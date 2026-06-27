import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';

import { ChannelTileComponent } from './channel-tile.component';
import { MemoryService } from '../memory.service';
import { MediaType } from '../models/mediaType';
import { getTauriInvokeCallsFor, setTauriInvokeMock } from '../../testing/tauri-mocks';

describe('ChannelTileComponent', () => {
  let component: ChannelTileComponent;
  let fixture: ComponentFixture<ChannelTileComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ChannelTileComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(ChannelTileComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('opens the edit group modal with the selected group data', () => {
    const memory = TestBed.inject(MemoryService);
    const modal = TestBed.inject(NgbModal);
    const modalRef = {
      componentInstance: {} as Record<string, unknown>,
      result: new Promise<unknown>(() => undefined),
    } as NgbModalRef;
    spyOn(modal, 'open').and.returnValue(modalRef);
    component.channel = {
      id: 4,
      name: 'Sports',
      image: 'https://example.test/sports.png',
      media_type: MediaType.group,
      source_id: 2,
    };

    component.edit_group();

    expect(memory.ModalRef).toBe(modalRef);
    expect(modalRef.componentInstance['name']).toBe('EditCustomGroupModal');
    expect(modalRef.componentInstance['editing']).toBeTrue();
    expect(modalRef.componentInstance['group']).toEqual({
      id: 4,
      name: 'Sports',
      image: 'https://example.test/sports.png',
      source_id: 2,
    });
    expect(modalRef.componentInstance['originalName']).toBe('Sports');
  });

  it('opens the EPG modal with fetched programme data', async () => {
    const memory = TestBed.inject(MemoryService);
    const modal = TestBed.inject(NgbModal);
    const modalRef = {
      componentInstance: {} as Record<string, unknown>,
      result: new Promise<unknown>(() => undefined),
    } as NgbModalRef;
    spyOn(modal, 'open').and.returnValue(modalRef);
    const epg = [
      {
        epg_id: 'epg-1',
        title: 'Morning News',
        description: '',
        start_time: '10:00',
        start_timestamp: 1782554400,
        end_time: '11:00',
        has_archive: false,
        now_playing: false,
      },
    ];
    setTauriInvokeMock('get_epg', epg);
    component.channel = {
      id: 9,
      name: 'News',
      url: 'https://example.test/news.m3u8',
      media_type: MediaType.livestream,
      source_id: 3,
    };

    await component.showEPGModal();

    expect(getTauriInvokeCallsFor('get_epg')[0].args).toEqual({ channel: component.channel });
    expect(memory.ModalRef).toBe(modalRef);
    expect(modalRef.componentInstance['epg']).toEqual(epg);
    expect(modalRef.componentInstance['name']).toBe('News');
    expect(modalRef.componentInstance['channelId']).toBe(9);
    expect(modalRef.componentInstance['sourceId']).toBe(3);
  });
});
