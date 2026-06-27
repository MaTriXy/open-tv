import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NgbActiveModal, NgbTypeaheadSelectItemEvent } from '@ng-bootstrap/ng-bootstrap';

import { DeleteGroupModalComponent } from './delete-group-modal.component';
import { ErrorService } from '../error.service';
import { MemoryService } from '../memory.service';
import { getTauriInvokeCallsFor } from '../../testing/tauri-mocks';

describe('DeleteGroupModalComponent', () => {
  let component: DeleteGroupModalComponent;
  let fixture: ComponentFixture<DeleteGroupModalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [DeleteGroupModalComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(DeleteGroupModalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('tracks replacement category selection and clears it when the input is emptied', () => {
    component.selectGroup({ item: { id: 42, name: 'News' } } as NgbTypeaheadSelectItemEvent);
    expect(component.new_group_id).toBe(42);

    component.checkEmpty('');

    expect(component.new_group_id).toBeUndefined();
  });

  it('deletes the category, refreshes channels, and closes the modal', async () => {
    const activeModal = TestBed.inject(NgbActiveModal);
    const error = TestBed.inject(ErrorService);
    const memory = TestBed.inject(MemoryService);
    const refreshValues: boolean[] = [];
    memory.Refresh.subscribe((value) => refreshValues.push(value));
    spyOn(activeModal, 'close');
    spyOn(error, 'success');

    component.group = { id: 5, source_id: 2 };
    component.new_group_id = 9;

    await component.delete();

    expect(getTauriInvokeCallsFor('delete_custom_group')[0].args).toEqual({
      id: 5,
      newId: 9,
      doChannelsUpdate: true,
    });
    expect(error.success).toHaveBeenCalledWith('Successfully deleted category');
    expect(refreshValues).toEqual([true]);
    expect(activeModal.close).toHaveBeenCalledWith('close');
    expect(component.loading).toBeFalse();
  });
});
