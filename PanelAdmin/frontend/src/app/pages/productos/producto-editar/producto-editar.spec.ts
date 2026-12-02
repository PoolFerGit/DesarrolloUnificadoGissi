import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideRouter } from '@angular/router';
import { ProductoEditar } from './producto-editar';

describe('ProductoEditar', () => {
  let component: ProductoEditar;
  let fixture: ComponentFixture<ProductoEditar>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ProductoEditar],
      providers: [provideRouter([]), provideHttpClient()],
    }).compileComponents();

    fixture = TestBed.createComponent(ProductoEditar);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
