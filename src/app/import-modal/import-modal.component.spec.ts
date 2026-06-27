import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';

import { ImportModalComponent } from './import-modal.component';
import { MemoryService } from '../memory.service';
import { getTauriInvokeCallsFor, setTauriInvokeMock } from '../../testing/tauri-mocks';

describe('ImportModalComponent', () => {
  let component: ImportModalComponent;
  let fixture: ComponentFixture<ImportModalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ImportModalComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(ImportModalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('imports the selected file, trims blank name overrides, refreshes sources, and closes', async () => {
    const activeModal = TestBed.inject(NgbActiveModal);
    const memory = TestBed.inject(MemoryService);
    const refreshValues: boolean[] = [];
    memory.RefreshSources.subscribe((value) => refreshValues.push(value));
    spyOn(activeModal, 'close');

    component.source_id = 11;
    component.nameOverride = '   ';

    await component.selectFile();

    expect(getTauriInvokeCallsFor('import')[0].args).toEqual({
      sourceId: 11,
      path: '/tmp/open-tv-test-input',
      nameOverride: undefined,
    });
    expect(refreshValues).toEqual([true]);
    expect(activeModal.close).toHaveBeenCalledWith('close');
  });

  it('does nothing when file selection is cancelled', async () => {
    const activeModal = TestBed.inject(NgbActiveModal);
    spyOn(activeModal, 'close');
    setTauriInvokeMock('plugin:dialog|open', null);

    await component.selectFile();

    expect(getTauriInvokeCallsFor('import').length).toBe(0);
    expect(activeModal.close).not.toHaveBeenCalled();
  });
});
