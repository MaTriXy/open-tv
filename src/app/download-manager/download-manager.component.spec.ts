import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Subject } from 'rxjs';

import { DownloadManagerComponent } from './download-manager.component';
import { DownloadService } from '../download.service';

describe('DownloadManagerComponent', () => {
  let component: DownloadManagerComponent;
  let fixture: ComponentFixture<DownloadManagerComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [DownloadManagerComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(DownloadManagerComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('returns active downloads from the download service', () => {
    const downloadService = TestBed.inject(DownloadService);
    downloadService.Downloads.set('movie-1', {
      id: 'movie-1',
      progress: 65,
      channel: { id: 1, name: 'Movie', source_id: 2 },
      complete: new Subject<boolean>(),
      progressUpdate: new Subject<number>(),
    });

    expect(component.getDownloads().map((download) => download.id)).toEqual(['movie-1']);
  });

  it('toggles minimized state and delegates cancellation to the service', async () => {
    const downloadService = TestBed.inject(DownloadService);
    spyOn(downloadService, 'abortDownload').and.resolveTo();

    component.toggleMinimize();
    await component.cancelDownload('movie-1');

    expect(component.isMinimized).toBeTrue();
    expect(downloadService.abortDownload).toHaveBeenCalledWith('movie-1');
  });
});
