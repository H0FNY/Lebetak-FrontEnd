import { ComponentFixture, TestBed } from '@angular/core/testing';

import { WorkerRegister } from './worker-register';

describe('WorkerRegister', () => {
  let component: WorkerRegister;
  let fixture: ComponentFixture<WorkerRegister>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [WorkerRegister]
    })
    .compileComponents();

    fixture = TestBed.createComponent(WorkerRegister);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
