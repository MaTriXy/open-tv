import { Component, Directive, EventEmitter, Input, Output, Provider, Type } from "@angular/core";
import { FormsModule } from "@angular/forms";
import { MatMenuModule } from "@angular/material/menu";
import { NoopAnimationsModule } from "@angular/platform-browser/animations";
import { RouterTestingModule } from "@angular/router/testing";
import {
  NgbActiveModal,
  NgbModal,
  NgbModalModule,
  NgbTooltipModule,
  NgbTypeaheadModule,
} from "@ng-bootstrap/ng-bootstrap";
import { KeyboardShortcutsModule } from "ng-keyboard-shortcuts";
import { DefaultNoComponentGlobalConfig, TOAST_CONFIG, ToastrService } from "ngx-toastr";
import { EMPTY, Subject } from "rxjs";
import { installTauriMocks } from "./tauri-mocks";
import type {
  ComponentFixture,
  TestBedStatic,
  TestModuleMetadata,
} from "../../node_modules/@angular/core/testing/index";

// @ts-ignore: this wrapper intentionally bypasses the spec-only path mapping for @angular/core/testing.
import * as AngularTestingRuntime from "../../node_modules/@angular/core/fesm2022/testing.mjs";

export type { ComponentFixture };

const AngularTesting = AngularTestingRuntime as typeof import("../../node_modules/@angular/core/testing/index");
const AngularTestBed = AngularTesting.TestBed;

class MockToastRef {
  onTap = EMPTY;
  onAction = EMPTY;
  onShown = EMPTY;
  onHidden = EMPTY;
  toastId = 0;
  state = new Subject();
}

class MockToastrService {
  success() {
    return new MockToastRef();
  }

  error() {
    return new MockToastRef();
  }

  info() {
    return new MockToastRef();
  }

  warning() {
    return new MockToastRef();
  }

  show() {
    return new MockToastRef();
  }

  clear() {}

  remove() {}
}

class MockNgbActiveModal {
  closed = EMPTY;
  dismissed = EMPTY;
  hidden = EMPTY;

  close(_result?: unknown) {}

  dismiss(_reason?: unknown) {}

  update(_options?: unknown) {}
}

class MockNgbModalRef {
  componentInstance: Record<string, unknown> = {};
  closed = EMPTY;
  dismissed = EMPTY;
  hidden = EMPTY;
  shown = EMPTY;
  result = Promise.resolve("close");

  close(_result?: unknown) {}

  dismiss(_reason?: unknown) {}

  update(_options?: unknown) {}
}

class MockNgbModal {
  activeInstances = EMPTY;

  open() {
    return new MockNgbModalRef();
  }

  dismissAll(_reason?: unknown) {}

  hasOpenModals() {
    return false;
  }
}

@Component({ selector: "app-loading", template: "" })
class LoadingStubComponent {
  @Input() center?: boolean;
}

@Component({ selector: "app-source-tile", template: "" })
class SourceTileStubComponent {
  @Input() source?: unknown;
  @Input() expiry?: unknown;
}

@Component({ selector: "app-download-manager", template: "" })
class DownloadManagerStubComponent {}

@Component({ selector: "app-sort-button", template: "" })
class SortButtonStubComponent {}

@Component({ selector: "app-sort-item", template: "" })
class SortItemStubComponent {
  @Input() sortType?: unknown;
  @Output() sortChange = new EventEmitter();
}

@Component({ selector: "app-channel-tile", template: "" })
class ChannelTileStubComponent {
  @Input() id?: unknown;
  @Input() channel?: unknown;
  @Input() viewMode?: unknown;
}

@Component({ selector: "app-epg-modal-item", template: "" })
class EpgModalItemStubComponent {
  @Input() epg?: unknown;
  @Input() name?: unknown;
  @Input() sourceId?: unknown;
  @Input() channelId?: unknown;
}

@Directive({ selector: "[empty]" })
class EmptyValidatorStubDirective {
  @Input("emptyDisabled") disabled?: boolean;
}

@Directive({ selector: "[source-name-exists]" })
class SourceNameExistsValidatorStubDirective {}

@Directive({ selector: "[group-name-exists]" })
class GroupNameExistsValidatorStubDirective {
  @Input() sourceId?: number;
  @Input() originalName?: string;
}

const SHARED_IMPORTS = [
  FormsModule,
  NoopAnimationsModule,
  RouterTestingModule,
  NgbModalModule,
  NgbTooltipModule,
  NgbTypeaheadModule,
  MatMenuModule,
  KeyboardShortcutsModule.forRoot(),
];

const SHARED_DECLARATIONS = [
  LoadingStubComponent,
  SourceTileStubComponent,
  DownloadManagerStubComponent,
  SortButtonStubComponent,
  SortItemStubComponent,
  ChannelTileStubComponent,
  EpgModalItemStubComponent,
  EmptyValidatorStubDirective,
  SourceNameExistsValidatorStubDirective,
  GroupNameExistsValidatorStubDirective,
];

const SHARED_PROVIDERS: Provider[] = [
  { provide: NgbActiveModal, useClass: MockNgbActiveModal },
  { provide: ToastrService, useClass: MockToastrService },
  {
    provide: TOAST_CONFIG,
    useValue: {
      default: DefaultNoComponentGlobalConfig,
      config: {},
    },
  },
  { provide: MockNgbModal, useClass: MockNgbModal },
  { provide: NgbModal, useExisting: MockNgbModal },
];

function appendUnique<T>(base: T[] = [], additional: T[] = []): T[] {
  const merged = [...base];

  for (const item of additional) {
    if (!merged.includes(item)) {
      merged.push(item);
    }
  }

  return merged;
}

function withOpenTvTestingDefaults(moduleDef: TestModuleMetadata = {}): TestModuleMetadata {
  installTauriMocks();

  return {
    ...moduleDef,
    imports: appendUnique(SHARED_IMPORTS, moduleDef.imports ?? []),
    declarations: appendUnique(moduleDef.declarations ?? [], SHARED_DECLARATIONS),
    providers: [...SHARED_PROVIDERS, ...(moduleDef.providers ?? [])],
  };
}

const testBedWithPatch = AngularTestBed as TestBedStatic & {
  __openTvTestingDefaultsPatched?: boolean;
};

if (!testBedWithPatch.__openTvTestingDefaultsPatched) {
  const configureTestingModule = testBedWithPatch.configureTestingModule.bind(testBedWithPatch);
  const createComponent = testBedWithPatch.createComponent.bind(testBedWithPatch);
  testBedWithPatch.configureTestingModule = ((moduleDef?: TestModuleMetadata) =>
    configureTestingModule(withOpenTvTestingDefaults(moduleDef))) as TestBedStatic["configureTestingModule"];
  testBedWithPatch.createComponent = (<T>(component: Type<T>) => {
    const fixture = createComponent(component);
    applyRequiredInputDefaults(component, fixture.componentInstance as Record<string, unknown>);
    return fixture;
  }) as TestBedStatic["createComponent"];
  testBedWithPatch.__openTvTestingDefaultsPatched = true;
}

function applyRequiredInputDefaults(component: Type<unknown>, instance: Record<string, unknown>) {
  if (component.name === "ChannelTileComponent" && instance["channel"] === undefined) {
    instance["channel"] = {
      id: 1,
      name: "Test channel",
      url: "https://example.test/channel.m3u8",
      source_id: 1,
      favorite: false,
    };
  }

  if (component.name === "EpgModalItemComponent" && instance["epg"] === undefined) {
    instance["epg"] = {
      epg_id: "test-epg",
      title: "Test programme",
      start_timestamp: 0,
      end_timestamp: 0,
      timeshift_url: "https://example.test/timeshift.m3u8",
    };
    instance["name"] = instance["name"] ?? "Test channel";
    instance["sourceId"] = instance["sourceId"] ?? 1;
    instance["channelId"] = instance["channelId"] ?? 1;
  }
}

export const TestBed = AngularTestBed;
export const ComponentFixtureAutoDetect = AngularTesting.ComponentFixtureAutoDetect;
export const ComponentFixtureNoNgZone = AngularTesting.ComponentFixtureNoNgZone;
export const TestComponentRenderer = AngularTesting.TestComponentRenderer;
export const async = AngularTesting.async;
export const discardPeriodicTasks = AngularTesting.discardPeriodicTasks;
export const fakeAsync = AngularTesting.fakeAsync;
export const flush = AngularTesting.flush;
export const flushMicrotasks = AngularTesting.flushMicrotasks;
export const getTestBed = AngularTesting.getTestBed;
export const inject = AngularTesting.inject;
export const resetFakeAsyncZone = AngularTesting.resetFakeAsyncZone;
export const tick = AngularTesting.tick;
export const waitForAsync = AngularTesting.waitForAsync;
export const withModule = AngularTesting.withModule;
