import { ComponentFixture, TestBed } from '@angular/core/testing';

import { EpgModalComponent } from './epg-modal.component';
import { EPG } from '../models/epg';

describe('EpgModalComponent', () => {
  let component: EpgModalComponent;
  let fixture: ComponentFixture<EpgModalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [EpgModalComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(EpgModalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('filters programmes to the selected day and updates the filter when navigating', () => {
    const today = new Date(2026, 5, 27, 12);
    const tomorrow = new Date(2026, 5, 28, 12);
    component.currentDate = new Date(today);
    component.epg = [
      { epg_id: 'today', title: 'Today', start_timestamp: today.getTime() / 1000 } as EPG,
      { epg_id: 'tomorrow', title: 'Tomorrow', start_timestamp: tomorrow.getTime() / 1000 } as EPG,
    ];

    component.filterEPGs();
    expect(component.filteredEPGs.map((epg) => epg.epg_id)).toEqual(['today']);

    component.next();
    expect(component.filteredEPGs.map((epg) => epg.epg_id)).toEqual(['tomorrow']);

    component.prev();
    expect(component.filteredEPGs.map((epg) => epg.epg_id)).toEqual(['today']);
  });
});
