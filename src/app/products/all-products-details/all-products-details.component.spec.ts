import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AllProductsDetailsComponent } from './all-products-details.component';

describe('AllProductsDetailsComponent', () => {
  let component: AllProductsDetailsComponent;
  let fixture: ComponentFixture<AllProductsDetailsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AllProductsDetailsComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AllProductsDetailsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
