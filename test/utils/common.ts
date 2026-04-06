import { ChainablePromiseElement } from 'webdriverio';
import logger from './logger';

/**
 * Reusable UI Utilities for WDIO tests
 */
class Common {

    /**
     * Clicks on an element after waiting for it to be clickable
     * @param element - ChainablePromiseElement to click
     */
    public static async clickElement(element: ChainablePromiseElement) {
        try {
            await element.waitForClickable({ timeout: 5000 });
            await element.click();
            logger.info(`Clicked on element: ${element}`);
        } catch (error) {
            logger.error(`Error clicking element: ${element} - ${error}`);
            throw error;
        }
    }

    /**
     * Sets value into an input field after clearing it
     * @param element - ChainablePromiseElement input field
     * @param value - Value to set
     */
    public static async setInputField(element: ChainablePromiseElement, value: string | number) {
        try {
            await element.waitForDisplayed({ timeout: 5000 });
            await element.clearValue();
            await element.setValue(value.toString());
            logger.info(`Set value "${value}" in element: ${element}`);
        } catch (error) {
            logger.error(`Error setting value in element: ${element} - ${error}`);
            throw error;
        }
    }

    /**
 * Enters a value into an input field using keyboard actions
 * @param element - ChainablePromiseElement input field
 * @param value - Value to enter
 */
    public static async enterInputField(element: ChainablePromiseElement, value: string | number) {
        try {
            // Wait until the element is displayed
            await element.waitForDisplayed({ timeout: 5000 });

            // Move cursor to the end using keyboard
            await element.click();
            await browser.keys('ArrowRight');

            // Enter the value
            await element.addValue(value.toString());

            logger.info(`Entered value "${value}" into element: ${element}`);
        } catch (error: any) {
            logger.error(`Error entering value in element: ${element} - ${error.message}`);
            throw error;
        }
    }

    /**
     * Retrieves value from JSON data object safely
     * @param dataObject - JSON object
     * @param key - Key to retrieve
     * @param defaultValue - Optional default value if key is missing
     */
    public static getData<T>(dataObject: any, key: string, defaultValue?: T): T | undefined {
        if (dataObject && key in dataObject) {
            return dataObject[key];
        }
        if (defaultValue !== undefined) return defaultValue;
        logger.warn(`Key "${key}" not found in data object`);
        return undefined;
    }

    /**
     * Selects a radio button or checkbox based on text
     * @param element - ChainablePromiseElement to click
     * @param expectedText - Text to match before clicking
     */
    public static async selectOptionByText(element: ChainablePromiseElement, expectedText: string) {
        try {
            await element.waitForClickable({ timeout: 5000 });
            const text = await element.getText();
            if (text.trim().toLowerCase() === expectedText.toLowerCase()) {
                await element.click();
                logger.info(`Selected option with text: ${text}`);
            } else {
                logger.warn(`Element text "${text}" does not match expected: "${expectedText}"`);
            }
        } catch (error) {
            logger.error(`Error selecting option by text: ${error}`);
            throw error;
        }
    }

    /**
     * Wait for element to be visible
     * @param element - ChainablePromiseElement
     * @param timeout - optional timeout in ms
     */
    public static async waitForElement(element: ChainablePromiseElement, timeout = 5000) {
        try {
            await element.waitForDisplayed({ timeout });
            logger.info(`Element is displayed: ${element}`);
        } catch (error) {
            logger.error(`Element not displayed within ${timeout}ms: ${element}`);
            throw error;
        }
    }
}

export default Common;