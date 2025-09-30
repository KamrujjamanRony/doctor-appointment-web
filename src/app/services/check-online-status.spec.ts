import { TestBed } from '@angular/core/testing';

import { CheckOnlineStatus } from './check-online-status';

describe('CheckOnlineStatus', () => {
  let service: CheckOnlineStatus;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(CheckOnlineStatus);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
