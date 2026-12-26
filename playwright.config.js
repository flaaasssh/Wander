const {defineConfig,devices}=require('@playwright/test');
module.exports=defineConfig({
 testDir:'./tests',
 timeout:30000,
 retries:1,
 use:{baseURL:'http://127.0.0.1:4173',trace:'retain-on-failure',...devices['Desktop Chrome']},
 webServer:{command:'npx serve -s dist -l 4173 -c ../serve.test.json',url:'http://127.0.0.1:4173',reuseExistingServer:!process.env.CI,timeout:60000},
 reporter:process.env.CI?'github':'list'
});
