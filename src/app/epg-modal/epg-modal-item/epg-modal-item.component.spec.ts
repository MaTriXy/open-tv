import { ComponentFixture, TestBed } from '@angular/core/testing';

import { EpgModalItemComponent } from './epg-modal-item.component';
import { ErrorService } from '../../error.service';
import { MemoryService } from '../../memory.service';
import { MediaType } from '../../models/mediaType';
import { getTauriInvokeCallsFor } from '../../../testing/tauri-mocks';

describe('EpgModalItemComponent', () => {
  let component: EpgModalItemComponent;
  let fixture: ComponentFixture<EpgModalItemComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [EpgModalItemComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(EpgModalItemComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('adds an EPG notification when notifications are enabled and the programme is not watched', async () => {
    const error = TestBed.inject(ErrorService);
    const memory = TestBed.inject(MemoryService);
    memory.trayEnabled = true;
    spyOn(error, 'success');

    await component.toggleNotification();

    expect(getTauriInvokeCallsFor('add_epg')[0].args).toEqual({
      epg: {
        channel_name: 'Test channel',
        epg_id: 'test-epg',
        start_timestamp: 0,
        title: 'Test programme',
      },
    });
    expect(error.success).toHaveBeenCalledWith('Added notification successfully');
    expect(memory.LoadingNotification).toBeFalse();
  });

  it('plays an archived programme as a temporary movie channel', async () => {
    await component.timeshift();

    expect(getTauriInvokeCallsFor('play')[0].args).toEqual({
      channel: {
        id: -1,
        url: 'https://example.test/timeshift.m3u8',
        name: 'Test programme',
        media_type: MediaType.movie,
        favorite: false,
        source_id: 1,
      },
      record: false,
    });
    expect(component.playing).toBeFalse();
  });
});
