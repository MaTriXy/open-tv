# Builder stage
FROM node:24.18.0-trixie-slim AS builder

ENV DEBIAN_FRONTEND=noninteractive

RUN apt update && apt install -y \
  ca-certificates \
  curl \
  wget \
  file \
  libwebkit2gtk-4.1-dev \
  build-essential \
  libssl-dev \
  libgtk-3-dev \
  libayatana-appindicator3-dev \
  librsvg2-dev \
  libxdo-dev \
  && curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh -s -- -y \
  && apt clean && rm -rf /var/lib/apt/lists/*

ENV PATH="/root/.cargo/bin:${PATH}"

WORKDIR /app

RUN corepack enable && corepack prepare pnpm@11.9.0 --activate

COPY package.json pnpm-lock.yaml ./
RUN pnpm config set --location project allowBuilds.esbuild true \
  && pnpm config set --location project allowBuilds.nice-napi true \
  && pnpm i --frozen-lockfile

COPY . .

RUN pnpm exec tauri build -- --bundles deb

# Runtime stage
FROM debian:trixie-slim

ENV DEBIAN_FRONTEND=noninteractive
ENV WEBKIT_DISABLE_DMABUF_RENDERER=1

WORKDIR /tmp

COPY --from=builder /app/src-tauri/target/release/bundle/deb/*.deb ./open-tv.deb

RUN apt update && apt install -y ./open-tv.deb \
  mesa-utils \
  libgl1-mesa-dri \
  mpv \
  ffmpeg \
  yt-dlp \
  && apt clean && rm -rf /var/lib/apt/lists/* \
  && rm open-tv.deb

CMD ["open_tv"]
