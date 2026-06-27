import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RestreamModalComponent } from './restream-modal.component';
import { MediaType } from '../models/mediaType';
import { emitTauriEvent, getTauriInvokeCallsFor } from '../../testing/tauri-mocks';

describe('RestreamModalComponent', () => {
  let component: RestreamModalComponent;
  let fixture: ComponentFixture<RestreamModalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [RestreamModalComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(RestreamModalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('loads network info and reacts to the started event', async () => {
    component.loading = true;

    await fixture.whenStable();
    emitTauriEvent('restream_started', true);

    expect(component.networkInfo?.port).toBe(3000);
    expect(component.selectedIP).toBe('127.0.0.1');
    expect(component.started).toBeTrue();
    expect(component.loading).toBeFalse();
  });

  it('starts re-streaming with the selected channel and configured port', async () => {
    component.channel = {
      id: 8,
      name: 'Live',
      url: 'https://example.test/live.m3u8',
      media_type: MediaType.livestream,
      source_id: 2,
    };
    component.networkInfo = { port: 4545, local_ips: ['192.0.2.10'], wan_ip: ['203.0.113.1'] };

    await component.start();

    expect(getTauriInvokeCallsFor('start_restream')[0].args).toEqual({
      channel: component.channel,
      port: 4545,
    });
    expect(component.started).toBeFalse();
    expect(component.loading).toBeFalse();
  });
});
