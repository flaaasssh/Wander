const {test,expect,devices}=require('@playwright/test');
test.use({...devices['iPhone SE'],defaultBrowserType:'chromium'});
test('four primary tabs and top-right profile keep everything accessible',async({page})=>{
 test.setTimeout(90000);
 await page.emulateMedia({reducedMotion:'reduce'});
 await page.goto('/');
 const names=['nav-home','nav-discover','nav-map','nav-trips'];
 for(const name of names){
   const tab=page.getByTestId(name); await expect(tab).toBeVisible();
   const bounds=await tab.boundingBox(); expect(bounds.width).toBeGreaterThanOrEqual(44);
 }
 await expect(page.getByTestId('nav-mine')).toHaveCount(0);
 await page.getByRole('button',{name:'My Profile',exact:true}).click();
 await expect(page.getByText('My Wander.',{exact:true})).toBeVisible();
 await expect(page.getByRole('button',{name:'Open Discovery Inbox',exact:true})).toBeVisible();
 await page.getByRole('button',{name:'Open Discovery Inbox',exact:true}).click();
 await expect(page.getByText('Discovery Inbox.',{exact:true})).toBeVisible();
 await page.getByTestId('nav-trips').click();
 await expect(page.getByText('My Trips',{exact:true})).toBeVisible();
 await page.getByRole('button',{name:'Plan together in Collab'}).click();
 await expect(page.getByText('Collab.',{exact:true})).toBeVisible();
 await page.getByTestId('nav-discover').click();
 await expect(page).toHaveURL(/\/discover$/);
 const creators=page.getByRole('button',{name:'Find travel creators',exact:true});
 await creators.scrollIntoViewIfNeeded();
 await creators.click();
 await expect(page.getByText('Good places. Great people.')).toBeVisible();
 await page.getByTestId('nav-home').click();
 await expect(page.getByText('There is more out there.')).toBeVisible();
});
test('search is available without scrolling through editorial content',async({page})=>{
 await page.goto('/discover');
 const search=page.getByPlaceholder('Search an island, beach, restaurant or stay…');
 await expect(search).toBeInViewport();
 await search.fill('Silver Beach');
 await expect(page.getByRole('button',{name:'Open Silver Beach',exact:true})).toBeVisible();
 await expect(page.getByRole('button',{name:'Open Phuket Old Town',exact:true})).toHaveCount(0);
 await search.fill('not a destination');
 await expect(page.getByText('No matches this time.')).toBeVisible();
 await page.getByRole('button',{name:'Clear filters'}).click();
 await expect(page.getByRole('button',{name:'Open Silver Beach',exact:true})).toBeVisible();
 expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(375);
});
