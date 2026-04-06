import { expect } from '@wdio/globals';
import RetirementPage from '../pageobjects/retirement.page';
import logger from '../utils/logger';
import retirementData from '../testdata/retirementData.json';

/**
 * Retirement Calculator Tests
 * Data-driven from retirementData.json
 */
describe('Retirement Calculator - Full Scenarios', () => {

    retirementData.fullDetails.forEach((data) => {
        it(`should calculate retirement for currentAge=${data.currentAge}, retirementAge=${data.retirementAge}`, async () => {
            await RetirementPage.open();
            logger.info('Opened retirement calculator page');

            await RetirementPage.closePopup();

            await RetirementPage.enterRetirementDetails(data);
            logger.info('Entered retirement details');

            await RetirementPage.selectSocialSecurity(data.ssIncome, data.ssOverride);
            logger.info('Selected social security option');

            await RetirementPage.clickAdjustDefaultValues();
            logger.info('Opened adjust default values modal');

            await RetirementPage.verifyAdjustDefaultsModalOpened();
            logger.info('Verified adjust default values modal opened');

            await RetirementPage.enterAdditionalDetails(data);
            logger.info('Entered additional adjustment details');

            await RetirementPage.clickSaveChanges();
            logger.info('Saved changes in adjust defaults');

            await RetirementPage.clickCalculate();
            logger.info('Clicked calculate');

            const result = await RetirementPage.getResults();
            logger.info('Calculated retirement result succesfully');

            expect(result.length).toBeGreaterThan(0);
        });
    });

});

describe('Retirement Calculator - Mandatory Fields', () => {
    it('should validate all mandatory fields', async () => {
        await RetirementPage.open();
        await RetirementPage.closePopup();
        await RetirementPage.verifyMandatoryFields();
        logger.info('Verified mandatory field errors successfully');
    });
});

describe('Retirement Calculator - Age Validation', () => {
    retirementData.ageValidation.forEach((ageData) => {
        it(`should validate age warnings for currentAge=${ageData.currentAge}, retirementAge=${ageData.retirementAge}`, async () => {
            await RetirementPage.open();
            await RetirementPage.closePopup();
            await RetirementPage.verifyAgeValidation(ageData);
        });
    });
});