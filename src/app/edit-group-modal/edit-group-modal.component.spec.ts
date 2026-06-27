import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';

import { EditGroupModalComponent } from './edit-group-modal.component';
import { ErrorService } from '../error.service';
import { MemoryService } from '../memory.service';
import { getTauriInvokeCallsFor } from '../../testing/tauri-mocks';

describe('EditGroupModalComponent', () => {
  let component: EditGroupModalComponent;
  let fixture: ComponentFixture<EditGroupModalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [EditGroupModalComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(EditGroupModalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('adds a trimmed category, refreshes sources, and closes the modal', async () => {
    const activeModal = TestBed.inject(NgbActiveModal);
    const error = TestBed.inject(ErrorService);
    const memory = TestBed.inject(MemoryService);
    const refreshValues: boolean[] = [];
    memory.RefreshSources.subscribe((value) => refreshValues.push(value));
    spyOn(activeModal, 'close');
    spyOn(error, 'success');

    component.group = { name: '  Sports  ', image: '  https://example.test/sports.png  ', source_id: 3 };

    await component.add_group();

    expect(getTauriInvokeCallsFor('add_custom_group')[0].args).toEqual({
      group: { name: 'Sports', image: 'https://example.test/sports.png', source_id: 3 },
    });
    expect(error.success).toHaveBeenCalledWith('Successfully added category');
    expect(refreshValues).toEqual([true]);
    expect(activeModal.close).toHaveBeenCalledWith('close');
  });

  it('edits a trimmed category and refreshes channels', async () => {
    const activeModal = TestBed.inject(NgbActiveModal);
    const error = TestBed.inject(ErrorService);
    const memory = TestBed.inject(MemoryService);
    const refreshValues: boolean[] = [];
    memory.Refresh.subscribe((value) => refreshValues.push(value));
    spyOn(activeModal, 'close');
    spyOn(error, 'success');

    component.group = { id: 7, name: '  Movies  ', image: '  https://example.test/movies.png  ', source_id: 3 };

    await component.edit_group();

    expect(getTauriInvokeCallsFor('edit_custom_group')[0].args).toEqual({
      group: { id: 7, name: 'Movies', image: 'https://example.test/movies.png', source_id: 3 },
    });
    expect(error.success).toHaveBeenCalledWith('Successfully updated category');
    expect(refreshValues).toEqual([true]);
    expect(activeModal.close).toHaveBeenCalledWith('close');
  });
});
