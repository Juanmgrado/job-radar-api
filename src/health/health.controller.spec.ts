import { Test, TestingModule } from '@nestjs/testing';
import { HealthCheckService, TypeOrmHealthIndicator } from '@nestjs/terminus';
import { HealthController } from './health.controller';

describe('HealthController', () => {
  let controller: HealthController;
  const pingCheck = jest.fn();
  const check = jest.fn();

  beforeEach(async () => {
    jest.clearAllMocks();
    const module: TestingModule = await Test.createTestingModule({
      controllers: [HealthController],
      providers: [
        { provide: HealthCheckService, useValue: { check } },
        { provide: TypeOrmHealthIndicator, useValue: { pingCheck } },
      ],
    }).compile();

    controller = module.get<HealthController>(HealthController);
  });

  it('checks the database connection', async () => {
    const result = { status: 'ok', info: { database: { status: 'up' } } };
    pingCheck.mockResolvedValue({ database: { status: 'up' } });
    check.mockImplementation(async (indicators: Array<() => Promise<unknown>>) => {
      await Promise.all(indicators.map((fn) => fn()));
      return result;
    });

    await expect(controller.check()).resolves.toEqual(result);
    expect(pingCheck).toHaveBeenCalledWith('database');
  });
});
