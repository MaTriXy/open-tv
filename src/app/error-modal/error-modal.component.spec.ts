import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ToastrService } from 'ngx-toastr';

import { ErrorModalComponent } from './error-modal.component';
import { getTauriInvokeCallsFor } from '../../testing/tauri-mocks';

describe('ErrorModalComponent', () => {
  let component: ErrorModalComponent;
  let fixture: ComponentFixture<ErrorModalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ErrorModalComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(ErrorModalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('copies the error text to the clipboard and shows a success toast', async () => {
    const toastr = TestBed.inject(ToastrService);
    spyOn(toastr, 'success').and.callThrough();
    component.error = 'Something failed';

    await component.copy();

    expect(getTauriInvokeCallsFor('plugin:clipboard-manager|write_text')[0].args).toEqual({
      text: 'Something failed',
      opts: undefined,
    });
    expect(toastr.success).toHaveBeenCalledWith('Copied error');
  });
});
