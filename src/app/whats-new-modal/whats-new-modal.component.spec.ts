import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';

import { WhatsNewModalComponent } from './whats-new-modal.component';
import { MemoryService } from '../memory.service';
import { getTauriInvokeCallsFor } from '../../testing/tauri-mocks';

describe('WhatsNewModalComponent', () => {
  let component: WhatsNewModalComponent;
  let fixture: ComponentFixture<WhatsNewModalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [WhatsNewModalComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(WhatsNewModalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('updates the seen version and closes when dismissed', () => {
    const activeModal = TestBed.inject(NgbActiveModal);
    const memory = TestBed.inject(MemoryService);
    spyOn(memory, 'updateVersion');
    spyOn(activeModal, 'close');

    component.close();

    expect(memory.updateVersion).toHaveBeenCalled();
    expect(activeModal.close).toHaveBeenCalledWith('Cross click');
  });

  it('opens the donation page through the shell plugin', () => {
    component.openDonate();

    expect(getTauriInvokeCallsFor('plugin:shell|open')[0].args).toEqual({
      path: 'https://github.com/Fredolx/open-tv/discussions/69',
    });
  });
});
