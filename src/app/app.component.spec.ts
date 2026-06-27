import { TestBed } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { Subject } from 'rxjs';
import { AppComponent } from './app.component';
import { DownloadService } from './download.service';

describe('AppComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        RouterTestingModule
      ],
      declarations: [
        AppComponent
      ],
    }).compileComponents();
  });

  it('should create the app', () => {
    const fixture = TestBed.createComponent(AppComponent);
    const app = fixture.componentInstance;
    expect(app).toBeTruthy();
  });

  it(`should have as title 'open-tv'`, () => {
    const fixture = TestBed.createComponent(AppComponent);
    const app = fixture.componentInstance;
    expect(app.title).toEqual('open-tv');
  });

  it('should render the router outlet without active downloads', () => {
    const fixture = TestBed.createComponent(AppComponent);
    fixture.detectChanges();
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('router-outlet')).not.toBeNull();
    expect(compiled.querySelector('app-download-manager')).toBeNull();
  });

  it('should render the download manager when downloads are active', () => {
    const downloads = TestBed.inject(DownloadService).Downloads;
    downloads.set('download-1', {
      id: 'download-1',
      progress: 25,
      channel: {
        id: 1,
        name: 'News',
        url: 'https://example.test/news.m3u8',
        source_id: 1,
        favorite: false,
      },
      complete: new Subject<boolean>(),
      progressUpdate: new Subject<number>(),
    });

    const fixture = TestBed.createComponent(AppComponent);
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('app-download-manager')).not.toBeNull();
  });
});
