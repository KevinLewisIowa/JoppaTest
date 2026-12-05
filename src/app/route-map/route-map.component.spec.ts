import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';

import { RouteMapComponent } from './route-map.component';

describe('RouteMapComponent', () => {
  let component: RouteMapComponent;
  let fixture: ComponentFixture<RouteMapComponent>;
  let originalGoogle: any;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ RouteMapComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    originalGoogle = (window as any).google;
    (window as any).google = {
      maps: {
        LatLng: class {},
        MapTypeId: { HYBRID: 'hybrid' },
        Map: class {},
        Marker: class {},
        InfoWindow: class {}
      }
    };
    fixture = TestBed.createComponent(RouteMapComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  afterEach(() => {
    if (originalGoogle === undefined) {
      delete (window as any).google;
    } else {
      (window as any).google = originalGoogle;
    }
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
