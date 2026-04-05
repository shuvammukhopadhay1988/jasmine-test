import { $ } from '@wdio/globals'
import Page from './page';

/**
 * sub page containing specific selectors and methods for a specific page
 */
class RetirementPage extends Page {
    /**
     * define selectors using getter methods
     */
    public get currentAge() { return $('#current-age'); }
    public get retirementAge() { return $('#retirement-age'); }
    public get currentIncome() { return $('#current-income'); }
    public get spouseIncome() { return $('#spouse-income'); }
    public get savings() { return $('#current-total-savings'); }
    public get contribution() { return $('#current-annual-savings'); }
    public get increase() { return $('#savings-increase-rate'); }

    public get socialSecurityYes() {
        return $('//label[@for="yes-social-benefits" and contains(text(),"Yes")]');
    }
    public get socialSecurityNo() {
        return $('//label[@for="no-social-benefits" and contains(text(),"No")]');
    }
    public get maritalStatusYes() {
        return $('//label[@for="married" and contains(text(),"Married")]');
    }
    public get socialSecurityOverride() {
        return $('#social-security-override');
    }

    // Adjust Defaults
    public get adjustDefaultsBtn() {
        return $('//a[@role="button" and contains(text(),"Adjust default values")]');
    }

    // Additional Fields
    public get additionalIncome() { return $('#additional-income'); }
    public get years() { return $('#retirement-duration'); }
    public get inflationYes() { return $('//label[@for="include-inflation" and contains(text(),"Yes")]'); }
    public get inflationRate() { return $('#expected-inflation-rate'); }
    public get percentIncome() { return $('#retirement-annual-income'); }
    public get preReturn() { return $('#pre-retirement-roi'); }
    public get postReturn() { return $('#post-retirement-roi'); }

    // Adjust Defaults
    public get saveChangesButton() {
        return $('//button[@type="button" and contains(text(),"Save changes")]');
    }
    // Actions
    public get calculateBtn() {
        return $('//button[@type="button" and contains(text(),"Calculate")]');
    }

    // ===== Error messages =====
    public get currentAgeError() { return $('#invalid-current-age-error'); }
    public get retirementAgeError() { return $('#invalid-retirement-age-error'); }
    public get currentIncomeError() { return $('#invalid-current-income-error'); }
    public get savingsError() { return $('#invalid-current-total-savings-error'); }
    public get contributionError() { return $('#invalid-current-annual-savings-error'); }
    public get increaseError() { return $('#invalid-savings-increase-rate-error'); }

    /**
     * overwrite specific options to adapt it to page object
     */
    public async open() {
        return super.open('retirement-calculator.html');
    }

    public get header() {
        return $('//*[@id="calculator-intro-section"]/h2');
    }

    public get popup() {
        return $('#onetrust-group-container');
    }

    public async closePopup() {
        const popup = this.popup;
        if (await popup.isDisplayed()) {
            const closeBtn = $('//button[contains(text(),"Reject optional cookies")]');
            await closeBtn.click();
        }
    }

    async enterRetirementDetails(data: any) {
        await this.currentAge.setValue(data.currentAge);
        await this.retirementAge.setValue(data.retirementAge);
        await this.currentIncome.click();
        await browser.keys('ArrowRight');
        await this.currentIncome.addValue(data.currentIncome);
        await this.spouseIncome.click();
        await browser.keys('ArrowRight');
        await this.spouseIncome.addValue(data.spouseIncome);
        await this.savings.click();
        await browser.keys('ArrowRight');
        await this.savings.addValue(data.savings);
        await this.contribution.setValue(data.contribution);
        await this.increase.setValue(data.increase);
    }

    async selectSocialSecurity(ssIncome: string, override: string) {
        if (ssIncome === 'yes') {
            await this.socialSecurityYes.click();
            await this.maritalStatusYes.click();
            await this.socialSecurityOverride.click();
            await browser.keys('ArrowRight');
            await this.socialSecurityOverride.setValue(override);
        }
    }

    async clickAdjustDefaultValues() {
        await this.adjustDefaultsBtn.click();
    }

    async enterAdditionalDetails(data: any) {
        await this.additionalIncome.click();
        await browser.keys('ArrowRight');
        await this.additionalIncome.setValue(data.additionalIncome);
        await this.years.setValue(data.years);

        if (data.inflation === 'yes') {
            await this.inflationYes.click();
        }

        await this.inflationRate.setValue(data.inflationRate);
        await this.percentIncome.setValue(data.percentIncome);
        await this.preReturn.setValue(data.preReturn);
        await this.postReturn.setValue(data.postReturn);
    }

    //code to click on Save Changes button in Adjust Defaults section
    async clickSaveChanges() {
        await this.saveChangesButton.click();
    }

    async clickCalculate() {
        await this.calculateBtn.click();
    }

    async getResults() {

        const result = $('//*[@id="result-message"]');
        await result.waitForDisplayed({ timeout: 10000 });

        await browser.waitUntil(
            async () => {
                const text = await result.getText();
                return text.length > 0;
            },
            {
                timeout: 10000,
                timeoutMsg: 'result not fully loaded'
            }
        );

        return $('//*[@id="result-message"]').getText();
    }
    //validate mandatory fields and error messages

    async clearField(field: ChainablePromiseElement) {
    await field.setValue('');
    }
    async verifyMandatoryFields() {
        // Clear all input fields
    await this.clearField(this.currentAge);
    await this.clearField(this.retirementAge);
    await this.clearField(this.currentIncome);
    await this.clearField(this.savings);
    await this.clearField(this.contribution);
    await this.clearField(this.increase);

    // Click calculate to trigger validations
    await this.clickCalculate();

    // Individual checks
    expect(await this.currentAgeError.getText()).toContain('Input required');
    expect(await this.retirementAgeError.getText()).toContain('Input required');
    expect(await this.currentIncomeError.getText()).toContain('Input required');
    expect(await this.savingsError.getText()).toContain('Input required');
    expect(await this.contributionError.getText()).toContain('Input required');
    expect(await this.increaseError.getText()).toContain('Input required');
  }
}

export default new RetirementPage();