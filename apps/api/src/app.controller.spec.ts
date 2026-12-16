import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';

describe('AppController', () => {
  let appController: AppController;

  beforeEach(() => {
    appController = new AppController(new AppService());
  });

  describe('root', () => {
    it('should return the API name', () => {
      expect(appController.getHello()).toBe('Digital Commerce Ecosystem API');
    });
  });

  describe('health', () => {
    it('should return an ok status', () => {
      expect(appController.getHealth()).toMatchObject({
        status: 'ok',
        service: 'digital-commerce-api',
      });
    });
  });
});
