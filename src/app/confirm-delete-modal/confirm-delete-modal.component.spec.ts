import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ConfirmDeleteModalComponent } from './confirm-delete-modal.component';
import { ErrorService } from '../error.service';
import { getTauriInvokeCallsFor, setTauriInvokeMock } from '../../testing/tauri-mocks';

describe('ConfirmDeleteModalComponent', () => {
  let component: ConfirmDeleteModalComponent;
  let fixture: ComponentFixture<ConfirmDeleteModalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ConfirmDeleteModalComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(ConfirmDeleteModalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('deletes the database and clears loading', async () => {
    await component.delete();

    expect(getTauriInvokeCallsFor('delete_database').length).toBe(1);
    expect(component.loading).toBeFalse();
  });

  it('reports delete failures and clears loading', async () => {
    const error = TestBed.inject(ErrorService);
    spyOn(error, 'handleError');
    setTauriInvokeMock('delete_database', () => Promise.reject('delete failed'));

    await component.delete();

    expect(error.handleError).toHaveBeenCalledWith('delete failed');
    expect(component.loading).toBeFalse();
  });
});
