import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NgbActiveModal, NgbTypeaheadSelectItemEvent } from '@ng-bootstrap/ng-bootstrap';

import { EditChannelModalComponent } from './edit-channel-modal.component';
import { ErrorService } from '../error.service';
import { MemoryService } from '../memory.service';
import { MediaType } from '../models/mediaType';
import { getTauriInvokeCallsFor } from '../../testing/tauri-mocks';

describe('EditChannelModalComponent', () => {
  let component: EditChannelModalComponent;
  let fixture: ComponentFixture<EditChannelModalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [EditChannelModalComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(EditChannelModalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('tracks category selection and clears it when the category input is emptied', () => {
    component.selectGroup({ item: { id: 12, name: 'Kids' } } as NgbTypeaheadSelectItemEvent);
    expect(component.channel.data.group_id).toBe(12);

    component.checkEmpty('');

    expect(component.channel.data.group_id).toBeUndefined();
  });

  it('adds a sanitized channel, omits empty headers, refreshes sources, and closes', async () => {
    const activeModal = TestBed.inject(NgbActiveModal);
    const error = TestBed.inject(ErrorService);
    const memory = TestBed.inject(MemoryService);
    const refreshValues: boolean[] = [];
    memory.RefreshSources.subscribe((value) => refreshValues.push(value));
    spyOn(activeModal, 'close');
    spyOn(error, 'success');

    component.channel = {
      data: {
        name: '  News  ',
        image: '  https://example.test/news.png  ',
        url: '  https://example.test/news.m3u8  ',
        media_type: MediaType.livestream,
        source_id: 4,
      },
      headers: {
        user_agent: '   ',
      },
    };

    await component.save();

    expect(getTauriInvokeCallsFor('add_custom_channel')[0].args).toEqual({
      channel: {
        data: {
          name: 'News',
          image: 'https://example.test/news.png',
          url: 'https://example.test/news.m3u8',
          media_type: MediaType.livestream,
          source_id: 4,
          favorite: false,
        },
        headers: undefined,
      },
    });
    expect(error.success).toHaveBeenCalledWith('Successfully added channel');
    expect(refreshValues).toEqual([true]);
    expect(activeModal.close).toHaveBeenCalledWith('close');
    expect(component.loading).toBeFalse();
  });
});
