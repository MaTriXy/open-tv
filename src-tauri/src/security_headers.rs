use anyhow::{Context, Result, bail};
use reqwest::{
    ClientBuilder,
    header::{HeaderMap, HeaderName, HeaderValue},
};
use url::Url;

use crate::types::ChannelHttpHeaders;

pub(crate) const MAX_HEADER_VALUE_BYTES: usize = 8 * 1024;
const ORIGIN_HEADER: &str = "Origin";
const REFERER_HEADER: &str = "Referer";
const USER_AGENT_HEADER: &str = "User-Agent";
const MPV_HTTP_ORIGIN: &str = "origin:";
const MPV_HTTP_REFERER: &str = "referer:";
const REDACTED_URL: &str = "[redacted-url]";

pub(crate) fn validate_header_value(name: &str, value: &str) -> Result<String> {
    if value.len() > MAX_HEADER_VALUE_BYTES {
        bail!("{name} header value exceeds {MAX_HEADER_VALUE_BYTES} bytes");
    }
    if value.contains('\r') || value.contains('\n') || value.contains('\0') {
        bail!("{name} header value contains a forbidden control character");
    }
    Ok(value.to_string())
}

pub(crate) fn validate_mpv_combined_header_value(name: &str, value: &str) -> Result<String> {
    let value = validate_header_value(name, value)?;
    if value.contains(',') {
        bail!("{name} header value cannot contain commas in mpv combined headers");
    }
    Ok(value)
}

pub(crate) fn validate_origin_header_value(value: &str) -> Result<String> {
    validate_header_value(ORIGIN_HEADER, value)
}

pub(crate) fn validate_referer_header_value(value: &str) -> Result<String> {
    validate_header_value(REFERER_HEADER, value)
}

pub(crate) fn validate_user_agent_header_value(value: &str) -> Result<String> {
    validate_header_value(USER_AGENT_HEADER, value)
}

pub(crate) fn build_mpv_http_header_fields(headers: &ChannelHttpHeaders) -> Result<Option<String>> {
    let mut fields = Vec::with_capacity(2);
    if let Some(origin) = headers.http_origin.as_ref() {
        let origin = validate_mpv_combined_header_value(ORIGIN_HEADER, origin)?;
        fields.push(format!("{MPV_HTTP_ORIGIN}{origin}"));
    }
    if let Some(referrer) = headers.referrer.as_ref() {
        let referrer = validate_mpv_combined_header_value(REFERER_HEADER, referrer)?;
        fields.push(format!("{MPV_HTTP_REFERER}{referrer}"));
    }
    Ok((!fields.is_empty()).then(|| fields.join(",")))
}

pub(crate) fn build_mpv_user_agent_arg_value(
    headers: &ChannelHttpHeaders,
    source_user_agent: Option<&str>,
) -> Result<Option<String>> {
    headers
        .user_agent
        .as_deref()
        .or(source_user_agent)
        .map(validate_user_agent_header_value)
        .transpose()
}

pub(crate) fn build_ffmpeg_header_arg(name: &str, value: &str) -> Result<String> {
    validate_header_name(name)?;
    let value = validate_header_value(name, value)?;
    Ok(format!("{name}: {value}"))
}

pub(crate) fn build_ffmpeg_header_args(headers: &ChannelHttpHeaders) -> Result<Vec<String>> {
    let mut args = Vec::with_capacity(3);
    if let Some(referrer) = headers.referrer.as_ref() {
        args.push(build_ffmpeg_header_arg(REFERER_HEADER, referrer)?);
    }
    if let Some(user_agent) = headers.user_agent.as_ref() {
        args.push(build_ffmpeg_header_arg(USER_AGENT_HEADER, user_agent)?);
    }
    if let Some(origin) = headers.http_origin.as_ref() {
        args.push(build_ffmpeg_header_arg(ORIGIN_HEADER, origin)?);
    }
    Ok(args)
}

pub(crate) fn build_reqwest_default_headers(headers: &ChannelHttpHeaders) -> Result<HeaderMap> {
    let mut header_map = HeaderMap::new();
    if let Some(origin) = headers.http_origin.as_ref() {
        let origin = validate_origin_header_value(origin)?;
        insert_reqwest_header(&mut header_map, ORIGIN_HEADER, &origin)?;
    }
    if let Some(referrer) = headers.referrer.as_ref() {
        let referrer = validate_referer_header_value(referrer)?;
        insert_reqwest_header(&mut header_map, REFERER_HEADER, &referrer)?;
    }
    Ok(header_map)
}

pub(crate) fn validated_reqwest_user_agent(value: &str) -> Result<HeaderValue> {
    let value = validate_user_agent_header_value(value)?;
    HeaderValue::from_str(&value).context("invalid User-Agent header value")
}

pub(crate) fn apply_reqwest_user_agent(
    builder: ClientBuilder,
    value: &str,
) -> Result<ClientBuilder> {
    Ok(builder.user_agent(validated_reqwest_user_agent(value)?))
}

pub(crate) fn apply_invalid_certificate_bypass(
    builder: ClientBuilder,
    allow_invalid_certificates: bool,
) -> ClientBuilder {
    if allow_invalid_certificates {
        return builder.danger_accept_invalid_certs(true);
    }
    builder
}

pub(crate) fn apply_channel_invalid_certificate_policy(
    builder: ClientBuilder,
    headers: Option<&ChannelHttpHeaders>,
) -> ClientBuilder {
    apply_invalid_certificate_bypass(
        builder,
        headers
            .and_then(|headers| headers.ignore_ssl)
            .unwrap_or(false),
    )
}

pub(crate) fn normalize_media_url_args_for_mpv(url: &str) -> Result<Vec<String>> {
    if url.is_empty() {
        bail!("media URL cannot be empty");
    }
    if url.contains('\0') {
        bail!("media URL contains a NUL byte");
    }
    if url.starts_with('-') {
        return Ok(vec!["--".to_string(), url.to_string()]);
    }
    Ok(vec![url.to_string()])
}

pub(crate) fn build_mpv_invalid_certificate_bypass_arg() -> String {
    "--ytdl-raw-options=no-check-certificates=True".to_string()
}

pub(crate) fn build_ffmpeg_tls_verify_bypass_args() -> Vec<String> {
    vec!["-tls_verify".to_string(), "0".to_string()]
}

pub(crate) fn validate_user_mpv_params(mpv_params: &str) -> Result<Vec<String>> {
    #[cfg(not(target_os = "windows"))]
    let params = shell_words::split(mpv_params)?;
    #[cfg(target_os = "windows")]
    let params = winsplit::split(mpv_params);

    for param in &params {
        validate_user_mpv_param(param)?;
    }

    Ok(params)
}

pub(crate) fn redact_url_for_error(raw_url: &str) -> String {
    let Ok(url) = Url::parse(raw_url) else {
        return REDACTED_URL.to_string();
    };
    redact_url(&url)
}

pub(crate) fn redact_url(url: &Url) -> String {
    let mut url = url.clone();
    let _ = url.set_username("");
    let _ = url.set_password(None);
    let retained_pairs: Vec<(String, String)> = url
        .query_pairs()
        .filter(|(key, _)| !is_secret_query_key(key))
        .map(|(key, value)| (key.into_owned(), value.into_owned()))
        .collect();
    url.set_query(None);
    if !retained_pairs.is_empty() {
        url.query_pairs_mut().extend_pairs(retained_pairs);
    }
    url.to_string()
}

fn insert_reqwest_header(headers: &mut HeaderMap, name: &str, value: &str) -> Result<()> {
    validate_header_name(name)?;
    let value = validate_header_value(name, value)?;
    headers.insert(
        HeaderName::from_bytes(name.as_bytes()).context("invalid HTTP header name")?,
        HeaderValue::from_str(&value).context("invalid HTTP header value")?,
    );
    Ok(())
}

fn validate_header_name(name: &str) -> Result<()> {
    if name.is_empty() {
        bail!("HTTP header name cannot be empty");
    }
    if !name
        .bytes()
        .all(|b| matches!(b, b'!' | b'#'..=b'\'' | b'*' | b'+' | b'-' | b'.' | b'0'..=b'9' | b'A'..=b'Z' | b'^'..=b'z' | b'|' | b'~'))
    {
        bail!("invalid HTTP header name: {name}");
    }
    Ok(())
}

fn validate_user_mpv_param(param: &str) -> Result<()> {
    if param.contains('\0') {
        bail!("mpv parameter contains a NUL byte");
    }
    if !param.starts_with('-') {
        return Ok(());
    }

    let option_name = canonical_mpv_option_name(param);
    if is_denied_mpv_option(option_name) {
        bail!("mpv option is not allowed in user parameters: {option_name}");
    }
    Ok(())
}

fn canonical_mpv_option_name(param: &str) -> &str {
    let option = param.split_once('=').map(|(name, _)| name).unwrap_or(param);
    let option = option.strip_prefix("--no-").unwrap_or(option);
    option.strip_prefix("--").unwrap_or(option)
}

fn is_denied_mpv_option(option_name: &str) -> bool {
    matches!(
        option_name,
        "script"
            | "scripts"
            | "script-opts"
            | "load-scripts"
            | "config"
            | "config-dir"
            | "include"
            | "profile"
            | "input-conf"
            | "input-ipc-server"
            | "input-commands"
            | "input-terminal"
            | "http-header-fields"
            | "user-agent"
            | "referrer"
            | "cookies"
            | "cookies-file"
            | "stream-record"
            | "record-file"
            | "o"
            | "of"
            | "ovc"
            | "oac"
            | "tls-verify"
            | "tls-ca-file"
            | "tls-cert-file"
            | "tls-key-file"
            | "tls-priority"
            | "ytdl-raw-options"
    )
}

fn is_secret_query_key(key: &str) -> bool {
    key.eq_ignore_ascii_case("username") || key.eq_ignore_ascii_case("password")
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn security_rejects_crlf_header_values_before_mpv_args() {
        for value in [
            "https://provider.example\rX-Injected: yes",
            "https://provider.example\nX-Injected: yes",
            "https://provider.example\r\nX-Injected: yes",
        ] {
            assert!(
                validate_header_value("Origin", value).is_err(),
                "CR/LF header values must be rejected before reaching mpv",
            );
        }
    }

    #[test]
    fn security_rejects_nul_header_values_before_reqwest_headers() {
        assert!(
            validate_header_value("User-Agent", "Open TV\0Injected").is_err(),
            "NUL bytes must be rejected before reqwest header construction",
        );
    }

    #[test]
    fn security_rejects_invalid_reqwest_user_agents_via_builder_helper() {
        for value in [
            "Open TV\rInjected: yes",
            "Open TV\nInjected: yes",
            "Open TV\0Injected",
        ] {
            assert!(
                apply_reqwest_user_agent(ClientBuilder::new(), value).is_err(),
                "invalid source User-Agent values must be rejected before reqwest clients are built",
            );
        }
    }

    #[test]
    fn security_rejects_oversize_header_values_before_ffmpeg_headers() {
        let oversize = "a".repeat(MAX_HEADER_VALUE_BYTES + 1);

        assert!(
            build_ffmpeg_header_arg("Referer", &oversize).is_err(),
            "oversize header values must be rejected before ffmpeg -headers",
        );
    }

    #[test]
    fn security_rejects_header_comma_injection_for_mpv_combined_headers() {
        let headers = ChannelHttpHeaders {
            http_origin: Some(
                "https://provider.example,referer:https://attacker.example".to_string(),
            ),
            ..Default::default()
        };

        assert!(
            build_mpv_http_header_fields(&headers).is_err(),
            "commas must not allow additional mpv --http-header-fields entries",
        );
    }

    #[test]
    fn security_builds_reqwest_headers_from_valid_values() {
        let headers = ChannelHttpHeaders {
            http_origin: Some("https://provider.example".to_string()),
            referrer: Some("https://provider.example/watch".to_string()),
            ..Default::default()
        };

        let headers = build_reqwest_default_headers(&headers).unwrap();

        assert_eq!(
            headers
                .get(ORIGIN_HEADER)
                .and_then(|value| value.to_str().ok()),
            Some("https://provider.example"),
        );
        assert_eq!(
            headers
                .get(REFERER_HEADER)
                .and_then(|value| value.to_str().ok()),
            Some("https://provider.example/watch"),
        );
    }

    #[test]
    fn security_rejects_dangerous_mpv_switches_in_user_params() {
        let dangerous_params = [
            "--script=/tmp/payload.lua",
            "--scripts=/tmp/mpv-scripts",
            "--script-opts=ytdl_hook-ytdl_path=/tmp/fake-ytdl",
            "--config=/tmp/mpv.conf",
            "--profile=external-provider-profile",
            "--input-conf=/tmp/input.conf",
            "--input-ipc-server=/tmp/mpv.sock",
            "--input-commands=quit",
            "--http-header-fields=Authorization: Bearer secret",
            "--stream-record=/tmp/provider-controlled.ts",
            "--tls-verify=no",
            "--ytdl-raw-options=no-check-certificates=True",
        ];

        for param in dangerous_params {
            assert!(
                validate_user_mpv_params(param).is_err(),
                "{param} should be denied",
            );
        }
    }

    #[test]
    fn security_separates_media_urls_beginning_with_dash_from_mpv_options() {
        let url = "-https://provider.example/live/1.ts";

        let args = normalize_media_url_args_for_mpv(url).unwrap();

        assert_eq!(args, vec!["--".to_string(), url.to_string()]);
    }

    #[test]
    fn security_centralizes_tls_bypass_argument_construction() {
        assert_eq!(
            build_mpv_invalid_certificate_bypass_arg(),
            "--ytdl-raw-options=no-check-certificates=True",
        );
        assert_eq!(
            build_ffmpeg_tls_verify_bypass_args(),
            vec!["-tls_verify".to_string(), "0".to_string()],
        );
    }

    #[test]
    fn security_redacts_userinfo_and_credential_query_pairs_from_urls() {
        let redacted = redact_url_for_error(
            "https://alice:s3cr3t@xtream.example/player_api.php?username=alice&password=s3cr3t&action=get_live_streams",
        );

        assert_eq!(
            redacted,
            "https://xtream.example/player_api.php?action=get_live_streams",
        );
    }

    #[test]
    fn security_redacts_invalid_urls_instead_of_echoing_possible_secrets() {
        let redacted = redact_url_for_error("not a url username=alice password=s3cr3t");

        assert_eq!(redacted, REDACTED_URL);
    }
}
