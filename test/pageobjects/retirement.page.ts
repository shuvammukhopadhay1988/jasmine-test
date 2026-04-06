import { $ } from '@wdio/globals';
import Page from './page';
import logger from '../utils/logger';
import common from '../utils/common';
import { ChainablePromiseElement } from 'webdriverio';

/**
 * RetirementPage
 * Refactored to use common for common element actions
 */
class RetirementPage extends Page {
    // ===== Selectors =====
    public get closeBtn() { return $('//button[contains(text(),"Reject optional cookies")]'); }
    public get currentAge() { return $('#current-age'); }
    public get retirementAge() { return $('#retirement-age'); }
    public get currentIncome() { return $('#current-income'); }
    public get spouseIncome() { return $('#spouse-income'); }
    public get savings() { return $('#current-total-savings'); }
    public get contribution() { return $('#current-annual-savings'); }
    public get increase() { return $('#savings-increase-rate'); }

    public get socialSecurityYes() { return $('//label[@for="yes-social-benefits" and contains(text(),"Yes")]'); }
    public get socialSecurityNo() { return $('//label[@for="no-social-benefits" and contains(text(),"No")]'); }
    public get maritalStatusYes() { return $('//label[@for="married" and contains(text(),"Married")]'); }
    public get socialSecurityOverride() { return $('#social-security-override'); }

    public get adjustDefaultsBtn() { return $('//a[@role="button" and contains(text(),"Adjust default values")]'); }
    public get adjustDefaultsModalTitle() {
        return $('//*[@id="default-values-modal-title"]');
    }
    public get additionalIncome() { return $('#additional-income'); }
    public get years() { return $('#retirement-duration'); }
    public get inflationYes() { return $('//label[@for="include-inflation" and contains(text(),"Yes")]'); }
    public get inflationNo() { return $('//label[@for="exclude-inflation" and contains(text(),"No")]'); }
    public get inflationRate() { return $('#expected-inflation-rate'); }
    public get percentIncome() { return $('#retirement-annual-income'); }
    public get preReturn() { return $('#pre-retirement-roi'); }
    public get postReturn() { return $('#post-retirement-roi'); }

    public get saveChangesButton() { return $('//button[@type="button" and contains(text(),"Save changes")]'); }
    public get calculateBtn() { return $('//button[@type="button" and contains(text(),"Calculate")]'); }
    public get fullresultButton() { return $('//button[contains(., "See full results")]'); }

    // ===== Error messages =====
    public get currentAgeError() { return $('#invalid-current-age-error'); }
    public get retirementAgeError() { return $('#invalid-retirement-age-error'); }
    public get currentIncomeError() { return $('#invalid-current-income-error'); }
    public get savingsError() { return $('#invalid-current-total-savings-error'); }
    public get contributionError() { return $('#invalid-current-annual-savings-error'); }
    public get increaseError() { return $('#invalid-savings-increase-rate-error'); }

    // ===== Age validation warnings =====
    public get currentAgeWarning() { return $('#invalid-current-age-error'); }
    public get retirementAgeWarning() { return $('#invalid-retirement-age-error'); }

    public get header() { return $('//*[@id="calculator-intro-section"]/h2'); }
    public get popup() { return $('#onetrust-group-container'); }
    public get resultsMessage() { return $('#result-message'); }

    // ===== Page Actions =====
    public async open(): Promise<void> {
        logger.info('Navigated to the retirement calculator page');
        return super.open('retirement-calculator.html');
    }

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

    public async clickAdjustDefaultValues(): Promise<void> {
        await common.clickElement(this.adjustDefaultsBtn);
    }

    /**
 * Verifies that the Adjust Default Values modal is displayed
 * by checking the modal title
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

    public async enterAdditionalDetails(data: any): Promise<void> {
        try {
            await common.enterInputField(this.additionalIncome, data.additionalIncome);
            await common.setInputField(this.years, data.years);

            if (data.inflation.toLowerCase() === 'yes') {
                await common.clickElement(this.inflationYes);
                // then add inflation rate otherwise not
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

    public async clickSaveChanges(): Promise<void> {
        await common.clickElement(this.saveChangesButton);
    }

    public async clickCalculate(): Promise<void> {
        await common.clickElement(this.calculateBtn);
    }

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

    public async clearField(field: ChainablePromiseElement): Promise<void> {
        await common.setInputField(field, '');
    }

    public async verifyMandatoryFields(): Promise<void> {
        try {
            await this.clearField(this.currentAge);
            await this.clearField(this.retirementAge);
            await this.clearField(this.currentIncome);
            await this.clearField(this.savings);
            await this.clearField(this.contribution);
            await this.clearField(this.increase);

            await this.clickCalculate();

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

    public async verifyAgeValidation(data: any): Promise<void> {
        try {
            // Set valid default values
            await this.enterRetirementDetails(data);

            if (data.currentAge !== undefined) {
                //await common.setInputField(this.currentAge, newCurrentAge);
                if (data.currentAge > 120) {
                    await this.clickCalculate();
                    expect(await this.currentAgeWarning.getText()).toContain('Age cannot be greater than 120');
                    logger.info(`Current age warning verified: ${await this.currentAgeWarning.getText()}`);
                }
            }

            if (data.retirementAge !== undefined) {
                //await common.setInputField(this.retirementAge, newRetirementAge);
                if (data.retirementAge > 120) {
                    await this.clickCalculate();
                    expect(await this.retirementAgeWarning.getText()).toContain('Age cannot be greater than 120');
                    logger.info(`Retirement age warning verified: ${await this.retirementAgeWarning.getText()}`);
                }
            }
        } catch (error: any) {
            logger.error(`Error in verifyAgeValidation: ${error.message}`);
            throw error;
        }
    }
}

export default new RetirementPage();