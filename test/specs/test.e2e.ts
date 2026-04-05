import { expect } from '@wdio/globals'
import RetirementPage from '../pageobjects/retirement.page'

describe('My Retirement application', () => {
    const data = [
        {
            currentAge: 40,
            retirementAge: 68,
            currentIncome: 100000,
            spouseIncome: 75000,
            savings: 500000,
            contribution: 10,
            increase: 0.25,
            ssIncome: 'yes',
            ssOverride: '4000',
            additionalIncome: 500,
            years: 20,
            inflation: 'yes',
            inflationRate: 3,
            percentIncome: 75,
            preReturn: 8,
            postReturn: 5
        }
    ];
    it('should calculate retirement amounts', async () => {
        await RetirementPage.open()

        await expect(RetirementPage.header).toBeExisting()
        await expect(RetirementPage.header).toHaveText(
            expect.stringContaining('Pre-retirement calculator'))

        //close the popup and ensure it is closed
        await RetirementPage.closePopup();
        await expect(RetirementPage.popup).not.toBeDisplayed();

        // When the user enters retirement details
        await RetirementPage.enterRetirementDetails(data[0]);

        // And selects social security income
        await RetirementPage.selectSocialSecurity(
            data[0].ssIncome,
            data[0].ssOverride
        );

        // And clicks adjust default values
        await RetirementPage.clickAdjustDefaultValues();

        // And enters additional adjustment details
        await RetirementPage.enterAdditionalDetails(data[0]);

        // And clicks save changes in adjust defaults
        await RetirementPage.clickSaveChanges();

        // Then clicks calculate final amount
        await RetirementPage.clickCalculate();

        // Print the calculated retirement amount to terminal
        await RetirementPage.getResults();
    })
})

describe('Retirement Calculator - Mandatory Fields', () => {  
  it('should validate all mandatory fields', async () => {
    await RetirementPage.open()
    await RetirementPage.closePopup();
//   call mandatory fields validation method
    await RetirementPage.verifyMandatoryFields();
  });

});
