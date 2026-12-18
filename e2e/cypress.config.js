const { defineConfig } = require("cypress");
const { createTestAccount } = require("nodemailer");
const { connect } = require("imap-simple");
const { simpleParser } = require("mailparser");

const createEmailAccount = async () => {
  const testAccount = await createTestAccount();
  const emailConfig = {
    imap: {
      user: testAccount.user,
      password: testAccount.pass,
      host: "imap.ethereal.email",
      port: 993,
      tls: true,
      authTimeout: 10000,
    },
  };
  const userEmail = {
    email: testAccount.user,
    async getLastEmail() {
      try {
        console.log(testAccount.user);
        const connection = await connect(emailConfig);
        await connection.openBox("INBOX");
        const searchCriteria = ["1:50"];
        const fetchOptions = {
          bodies: [""],
        };
        const messages = await connection.search(searchCriteria, fetchOptions);
        connection.end();
        console.log("emails", messages);
        if (!messages.length) return null;
        const mail = await simpleParser(
          messages[messages.length - 1].parts[0].body
        );
        return {
          subject: mail.subject,
          text: mail.text,
          html: mail.html,
        };
      } catch (error) {
        console.log(error);
        return null;
      }
    },
  };

  return userEmail;
};

module.exports = defineConfig({
  // Cypress 16 deprecates Electron. In it, registering the site's service
  // worker also fails with a script evaluation error.
  defaultBrowser: "chrome",
  e2e: {
    baseUrl: "http://localhost:3000",
    downloadsFolder: "src/downloads",
    fixturesFolder: "src/fixtures",
    screenshotsFolder: "src/screenshots",
    specPattern: "src/tests/**/*.cy.ts",
    supportFile: "src/support/e2e.ts",
    videosFolder: "src/videos",
    async setupNodeEvents(on, config) {
      // Chrome on a Linux runner finds no mouse, so it matches (hover: none)
      // and never applies the site's hover styles. These settings give it the
      // mouse of a desktop visitor: hover type 2 is hover, pointer type 4 is fine.
      on("before:browser:launch", (browser, launchOptions) => {
        if (browser.family === "chromium") {
          launchOptions.args.push(
            "--blink-settings=primaryHoverType=2,availableHoverTypes=2,primaryPointerType=4,availablePointerTypes=4",
          );
        }
        return launchOptions;
      });
      const emailAccount = await createEmailAccount();
      on("task", {
        getUserEmail() {
          return emailAccount.email;
        },

        getLastEmail() {
          return emailAccount.getLastEmail();
        },
      });
    },
  },
});
