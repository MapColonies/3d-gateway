import jsLogger from '@map-colonies/js-logger';
import { trace } from '@opentelemetry/api';
import { register } from 'prom-client';
import { SERVICES } from '../../../src/common/constants';
import { tracing } from '../../../src/common/tracing';
import { registerExternalValues } from '../../../src/containerConfig';
import { getTerminusOptions } from '../../../src/terminusOptions';

describe('terminus options', function () {
  beforeEach(function () {
    register.clear();
  });

  afterEach(function () {
    jest.restoreAllMocks();
  });

  const getOptions = (): ReturnType<typeof getTerminusOptions> => {
    const container = registerExternalValues({
      override: [
        { token: SERVICES.LOGGER, provider: { useValue: jsLogger({ enabled: false }) } },
        { token: SERVICES.TRACER, provider: { useValue: trace.getTracer('testTracer') } },
      ],
      useChild: true,
    });
    return getTerminusOptions(container);
  };

  it('should register only the health check paths', function () {
    expect(Object.keys(getOptions().healthChecks ?? {})).toEqual(['/liveness']);
  });

  it('should stop tracing when terminus calls onSignal', async function () {
    const stopTracing = jest.spyOn(tracing, 'stop').mockResolvedValue(undefined);

    await getOptions().onSignal?.();

    expect(stopTracing).toHaveBeenCalledTimes(1);
  });
});
