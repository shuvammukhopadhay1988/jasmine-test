// Import the browser object from WebdriverIO globals for automated browser interactions
import { browser } from '@wdio/globals'
import logger from '../utils/logger'

export default class Page {
    /**
    * Opens a sub page of the page
    * @param path path of the sub page (e.g. /path/to/page.html)
    */
    public async open(path: string): Promise<void> {
    try {
        const url = `https://www.securian.com/insights-tools/${path}`;
        
        logger.info(`Opening sub page: ${url}`);

        await browser.url(url);

        // Optional: wait for page to fully load
        await browser.waitUntil(
            async () => (await browser.getTitle()).length > 0,
            {
                timeout: 10000,
                timeoutMsg: `Page did not load properly: ${url}`
            }
        );

        logger.info(`Successfully navigated to: ${url}`);

    } catch (error: any) {
        logger.error(`Error navigating to path: ${path} | ${error.message}`);
        throw error;
    }
}
}
