import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TodoTemplateDrivenForm } from './todo-template-driven-form';

describe('TodoTemplateDrivenForm', () => {
  let component: TodoTemplateDrivenForm;
  let fixture: ComponentFixture<TodoTemplateDrivenForm>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TodoTemplateDrivenForm],
    }).compileComponents();

    fixture = TestBed.createComponent(TodoTemplateDrivenForm);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
