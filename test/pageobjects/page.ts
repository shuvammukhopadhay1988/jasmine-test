// Import the browser object from WebdriverIO globals
// This allows us to interact with the browser in automated tests
import { browser } from '@wdio/globals'
import logger from '../utils/logger'

/**
 * Page
 * Base page class for all page objects.
 * Provides common methods to interact with web pages.
 * All other pages (e.g., RetirementPage) should extend this class.
 */
export default class Page {
    /**
     * Opens a subpage of the website.
     * Constructs a full URL based on the provided path, navigates to it,
     * and waits for the page to load completely.
     * 
     * @param path - Relative path to the subpage (e.g., 'retirement-calculator.html')
     */
    public async open(path: string): Promise<void> {
        try {
            // Construct full URL of the subpage
            const url = `https://www.securian.com/insights-tools/${path}`;
            logger.info(`Opening sub page: ${url}`);

            // Navigate to the page using WebdriverIO browser object
            await browser.url(url);

            // Optional: wait until the page's title is loaded
            // Ensures the page is fully loaded before performing further actions
            await browser.waitUntil(
                async () => (await browser.getTitle()).length > 0, // Check if title exists
                {
                    timeout: 10000, // Max wait 10 seconds
                    timeoutMsg: `Page did not load properly: ${url}` // Error if timeout
                }
            );

            logger.info(`Successfully navigated to: ${url}`);
        } catch (error: any) {
            // Log and re-throw error for the test framework to catch
            logger.error(`Error navigating to path: ${path} | ${error.message}`);
            throw error;
        }
    }
}