import { $ } from '@wdio/globals';
import Page from './page';
import logger from '../utils/logger';
import common from '../utils/common';
import { ChainablePromiseElement } from 'webdriverio';

/**
 * RetirementPage
 * Page Object Model for the Retirement Calculator page.
 * Uses common utility functions for interacting with elements.
 */
class RetirementPage extends Page {
    // ===== Selectors =====
    // Buttons
    public get closeBtn() { return $('//button[contains(text(),"Reject optional cookies")]'); }
    public get adjustDefaultsBtn() { return $('//a[@role="button" and contains(text(),"Adjust default values")]'); }
    public get saveChangesButton() { return $('//button[@type="button" and contains(text(),"Save changes")]'); }
    public get calculateBtn() { return $('//button[@type="button" and contains(text(),"Calculate")]'); }
    public get fullresultButton() { return $('//button[contains(., "See full results")]'); }

    // Input fields
    public get currentAge() { return $('#current-age'); }
    public get retirementAge() { return $('#retirement-age'); }
    public get currentIncome() { return $('#current-income'); }
    public get spouseIncome() { return $('#spouse-income'); }
    public get savings() { return $('#current-total-savings'); }
    public get contribution() { return $('#current-annual-savings'); }
    public get increase() { return $('#savings-increase-rate'); }
    public get socialSecurityOverride() { return $('#social-security-override'); }
    public get additionalIncome() { return $('#additional-income'); }
    public get years() { return $('#retirement-duration'); }
    public get inflationRate() { return $('#expected-inflation-rate'); }
    public get percentIncome() { return $('#retirement-annual-income'); }
    public get preReturn() { return $('#pre-retirement-roi'); }
    public get postReturn() { return $('#post-retirement-roi'); }

    // Radio buttons / toggles
    public get socialSecurityYes() { return $('//label[@for="yes-social-benefits" and contains(text(),"Yes")]'); }
    public get socialSecurityNo() { return $('//label[@for="no-social-benefits" and contains(text(),"No")]'); }
    public get maritalStatusYes() { return $('//label[@for="married" and contains(text(),"Married")]'); }
    public get inflationYes() { return $('//label[@for="include-inflation" and contains(text(),"Yes")]'); }
    public get inflationNo() { return $('//label[@for="exclude-inflation" and contains(text(),"No")]'); }

    // Modal / Popup elements
    public get adjustDefaultsModalTitle() { return $('//*[@id="default-values-modal-title"]'); }
    public get popup() { return $('#onetrust-group-container'); }

    // Error messages for mandatory field validation
    public get currentAgeError() { return $('#invalid-current-age-error'); }
    public get retirementAgeError() { return $('#invalid-retirement-age-error'); }
    public get currentIncomeError() { return $('#invalid-current-income-error'); }
    public get savingsError() { return $('#invalid-current-total-savings-error'); }
    public get contributionError() { return $('#invalid-current-annual-savings-error'); }
    public get increaseError() { return $('#invalid-savings-increase-rate-error'); }

    // Age warnings for invalid input
    public get currentAgeWarning() { return $('#invalid-current-age-error'); }
    public get retirementAgeWarning() { return $('#invalid-retirement-age-error'); }

    // Page content elements
    public get header() { return $('//*[@id="calculator-intro-section"]/h2'); }
    public get resultsMessage() { return $('#result-message'); }

    // ===== Page Actions =====

    /**
     * Opens the Retirement Calculator page.
     */
    public async open(): Promise<void> {
        logger.info('Navigated to the retirement calculator page');
        return super.open('retirement-calculator.html');
    }

    /**
     * Closes cookie consent or other popups if displayed.
     */
    public async closePopup(): Promise<void> {
        try {
            const popup = this.popup;
            if (await popup.isExisting() && await popup.isDisplayed()) {
                logger.info('Popup is displayed, closing it...');
                await common.clickElement(this.closeBtn);
                await popup.waitForDisplayed({ reverse: true, timeout: 5000 });
                logger.info('Popup closed successfully');
            } else {
                logger.info('Popup was not displayed');
            }
        } catch (error: any) {
            logger.error(`Error while closing popup: ${error.message}`);
            throw error;
        }
    }

    /**
     * Enters user retirement details into the form fields.
     * @param data - Object containing retirement info
     */
    public async enterRetirementDetails(data: any): Promise<void> {
        try {
            await common.setInputField(this.currentAge, data.currentAge);
            await common.setInputField(this.retirementAge, data.retirementAge);
            await common.enterInputField(this.currentIncome, data.currentIncome);
            await common.enterInputField(this.spouseIncome, data.spouseIncome);
            await common.enterInputField(this.savings, data.savings);
            await common.setInputField(this.contribution, data.contribution);
            await common.setInputField(this.increase, data.increase);
        } catch (error: any) {
            logger.error(`Error in enterRetirementDetails: ${JSON.stringify(data)} | ${error.message}`);
            throw error;
        }
    }

    /**
     * Selects social security options and optional override.
     * @param ssIncome - "yes" or "no"
     * @param override - override amount if applicable
     */
    public async selectSocialSecurity(ssIncome: string, override: string): Promise<void> {
        try {
            if (ssIncome.toLowerCase() === 'yes') {
                await common.clickElement(this.socialSecurityYes);
                await common.clickElement(this.maritalStatusYes);
                await common.enterInputField(this.socialSecurityOverride, override);
            } else {
                await common.clickElement(this.socialSecurityNo);
            }
        } catch (error: any) {
            logger.error(`Error in selectSocialSecurity: ${ssIncome} | ${error.message}`);
            throw error;
        }
    }

    /**
     * Clicks the 'Adjust Default Values' button to open modal.
     */
    public async clickAdjustDefaultValues(): Promise<void> {
        await common.clickElement(this.adjustDefaultsBtn);
    }

    /**
     * Verifies that the Adjust Default Values modal is displayed by checking its title.
     */
    public async verifyAdjustDefaultsModalOpened(): Promise<void> {
        try {
            await this.adjustDefaultsModalTitle.waitForDisplayed({ timeout: 5000 });
            const titleText = await this.adjustDefaultsModalTitle.getText();
            expect(titleText).toBe('Default calculator values');
            logger.info(`Adjust Default Values modal opened successfully with title: "${titleText}"`);
        } catch (error: any) {
            logger.error(`Adjust Default Values modal did not open or title mismatch: ${error.message}`);
            throw error;
        }
    }

    /**
     * Enters additional retirement details like inflation, years, and expected returns.
     */
    public async enterAdditionalDetails(data: any): Promise<void> {
        try {
            await common.enterInputField(this.additionalIncome, data.additionalIncome);
            await common.setInputField(this.years, data.years);

            // Handle inflation input
            if (data.inflation.toLowerCase() === 'yes') {
                await common.clickElement(this.inflationYes);
                await common.setInputField(this.inflationRate, data.inflationRate);
            } else {
                await common.clickElement(this.inflationNo);
            }

            await common.setInputField(this.percentIncome, data.percentIncome);
            await common.setInputField(this.preReturn, data.preReturn);
            await common.setInputField(this.postReturn, data.postReturn);

        } catch (error: any) {
            logger.error(`Error in enterAdditionalDetails: ${JSON.stringify(data)} | ${error.message}`);
            throw error;
        }
    }

    /**
     * Clicks the 'Save changes' button in the modal.
     */
    public async clickSaveChanges(): Promise<void> {
        await common.clickElement(this.saveChangesButton);
    }

    /**
     * Clicks the 'Calculate' button to compute retirement results.
     */
    public async clickCalculate(): Promise<void> {
        await common.clickElement(this.calculateBtn);
    }

    /**
     * Retrieves the full retirement results message after calculation.
     */
    public async getResults(): Promise<string> {
        try {
            await common.waitForElement(this.fullresultButton, 10000);
            await common.clickElement(this.fullresultButton);

            const text = await this.resultsMessage.getText();
            logger.info(`Retrieved results: ${text}`);
            return text;
        } catch (error: any) {
            logger.error(`Error in getResults: ${error.message}`);
            throw error;
        }
    }

    /**
     * Clears a given input field by setting its value to empty string.
     * @param field - WebdriverIO element to clear
     */
    public async clearField(field: ChainablePromiseElement): Promise<void> {
        await common.setInputField(field, '');
    }

    /**
     * Verifies that all mandatory fields display appropriate validation messages when empty.
     */
    public async verifyMandatoryFields(): Promise<void> {
        try {
            // Clear all required fields
            await this.clearField(this.currentAge);
            await this.clearField(this.retirementAge);
            await this.clearField(this.currentIncome);
            await this.clearField(this.savings);
            await this.clearField(this.contribution);
            await this.clearField(this.increase);

            // Trigger validation
            await this.clickCalculate();

            // Validate error messages
            expect(await this.currentAgeError.getText()).toContain('Input required');
            expect(await this.retirementAgeError.getText()).toContain('Input required');
            expect(await this.currentIncomeError.getText()).toContain('Input required');
            expect(await this.savingsError.getText()).toContain('Input required');
            expect(await this.contributionError.getText()).toContain('Input required');
            expect(await this.increaseError.getText()).toContain('Input required');

            logger.info('Mandatory field validation verified successfully');
        } catch (error: any) {
            logger.error(`Error in verifyMandatoryFields: ${error.message}`);
            throw error;
        }
    }

    /**
     * Verifies age validation warnings for unrealistic input values.
     * @param data - Object containing currentAge and retirementAge
     */
    public async verifyAgeValidation(data: any): Promise<void> {
        try {
            // Enter valid retirement details
            await this.enterRetirementDetails(data);

            // Validate current age warning
            if (data.currentAge !== undefined && data.currentAge > 120) {
                await this.clickCalculate();
                expect(await this.currentAgeWarning.getText()).toContain('Age cannot be greater than 120');
                logger.info(`Current age warning verified: ${await this.currentAgeWarning.getText()}`);
            } else {
                logger.info(`Current age less than 120 verified: ${await this.currentAgeWarning.getText()}`);
            }

            // Validate retirement age warning
            if (data.retirementAge !== undefined && data.retirementAge > 120) {
                await this.clickCalculate();
                expect(await this.retirementAgeWarning.getText()).toContain('Age cannot be greater than 120');
                logger.info(`Retirement age warning verified: ${await this.retirementAgeWarning.getText()}`);
            } else {
                logger.info(`Retirement age less than 120 verified: ${await this.retirementAgeWarning.getText()}`);
            }

        } catch (error: any) {
            logger.error(`Error in verifyAgeValidation: ${error.message}`);
            throw error;
        }
    }
}

export default new RetirementPage();