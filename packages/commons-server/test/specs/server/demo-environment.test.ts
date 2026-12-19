import {
  BuildDemoEnvironment,
  EnvironmentSchema,
  repairRefs
} from '@mockoon/commons';
import { deepStrictEqual, equal, ok } from 'node:assert';
import { after, before, describe, it } from 'node:test';
import { MockoonServer } from '../../../src';

describe('Demo environment users route', () => {
  let testServer: MockoonServer;

  before(() => {
    const environment = repairRefs(
      EnvironmentSchema.validate(BuildDemoEnvironment()).value
    );
    environment.port = 3012;
    testServer = new MockoonServer(environment);
    testServer.start();
  });

  after(() => {
    testServer.stop();
  });

  it('should return generated users instead of a Faker method error', async () => {
    const response = await fetch('http://localhost:3012/users');
    const body = await response.text();

    equal(response.status, 200);
    ok(!body.includes('is not a valid Faker method'), body);
    ok(!body.includes('internet.userName'), body);

    const users = JSON.parse(body) as { id: string; username: string }[];
    ok(Array.isArray(users));
    equal(users.length, 50);
    ok(users[0].id);
    ok(users[0].username);
  });

  it('should serve demo route bodies without upstream documentation URLs', async () => {
    const templateResponse = await fetch('http://localhost:3012/template');
    const templateBody = await templateResponse.text();
    const forwardResponse = await fetch(
      'http://localhost:3012/forward-and-record'
    );
    const forwardBody = await forwardResponse.text();

    equal(templateResponse.status, 200);
    equal(forwardResponse.status, 200);
    ok(!templateBody.includes('mockoon.com'), templateBody);
    ok(!forwardBody.includes('mockoon.com'), forwardBody);
    deepStrictEqual(JSON.parse(templateBody).total, '10');
  });
});
