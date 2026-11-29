const {test,expect}=require('@playwright/test');

test('all primary sections and navigation work',async({page})=>{
 await page.goto('/');
 await expect(page.getByText('Go somewhere')).toBeVisible();
 await page.getByRole('button',{name:'Explore the interactive map'}).click();
 await expect(page.getByText('The world, recommended.')).toBeVisible();
 await page.getByRole('button',{name:'Creators',exact:true}).first().click();
 await expect(page.getByText('Good places. Great people.')).toBeVisible();
 await page.getByRole('button',{name:'Contribute',exact:true}).first().click();
 await expect(page.getByText('Every place has a story.')).toBeVisible();
 await page.getByRole('button',{name:'My Wander',exact:true}).first().click();
 await expect(page.getByText('My Wander.')).toBeVisible();
 await page.getByRole('button',{name:'Open Discovery Inbox',exact:true}).click();
 await expect(page.getByText('Discovery Inbox.')).toBeVisible();
 await page.getByRole('button',{name:'WANDER home'}).click();
 await expect(page.getByText('Go somewhere')).toBeVisible();
});

test('destination and search buttons lead to relevant content',async({page})=>{
 await page.goto('/');
 await page.getByRole('button',{name:'Explore Phuket'}).click();
 await expect(page.getByText('Phuket', {exact:true}).first()).toBeVisible();
 await expect(page.getByText('Phuket Old Town').first()).toBeVisible();
 await page.getByRole('button',{name:'WANDER home'}).click();
 await page.getByPlaceholder('Search an island, beach, restaurant or stay…').fill('notarealplace');
 await expect(page.getByText('No matches this time.')).toBeVisible();
 await page.getByRole('button',{name:'Clear filters'}).click();
 await expect(page.getByText('Places worth finding')).toBeVisible();
});

test('save a location and import an inbox link',async({page})=>{
 await page.goto('/');
 await page.getByRole('button',{name:'Save place'}).first().click();
 await page.getByRole('button',{name:'My Wander',exact:true}).first().click();
 await expect(page.getByText('1', {exact:true}).first()).toBeVisible();
 await page.getByRole('button',{name:'Open Discovery Inbox',exact:true}).click();
 const importButton=page.getByRole('button',{name:'Import to my inbox →'});
 await expect(importButton).toBeDisabled();
 await page.getByPlaceholder('Paste an Instagram / TikTok / YouTube link').fill('https://www.instagram.com/reel/DemoExample123/?utm_source=test');
 await importButton.click();
 await expect(page.getByText('Added to inbox — review the place below.')).toBeVisible();
 await page.getByRole('button',{name:'Review & save'}).first().click();
 const saveButton=page.getByRole('button',{name:'Save place to my map'});
 await expect(saveButton).toBeDisabled();
 await page.getByRole('button',{name:'Silver Beach'}).click();
 await expect(saveButton).toBeEnabled();
 await saveButton.click();
 await expect(page.getByText('✓ Saved to map')).toBeVisible();
});

test('editorial story opens place details and can be saved',async({page})=>{
 await page.goto('/');
 await page.getByRole('button',{name:'Explore story The art of doing less'}).click();
 await expect(page.getByText('The kind of coastline you remember.')).toBeVisible();
 await page.getByRole('button',{name:'Save this place'}).click();
 await expect(page.getByRole('button',{name:'Remove saved place'})).toBeVisible();
 await page.getByRole('button',{name:'Find this place on the map'}).click();
 await expect(page.getByText('The world, recommended.')).toBeVisible();
 await expect(page.getByRole('button',{name:'Explore this place ↗'})).toBeVisible();
});
test('the map discovery rail selects a place and opens its detail',async({page})=>{
 await page.goto('/map');
 await page.getByRole('button',{name:'Select Silver Beach on map'}).click();
 await expect(page.getByRole('button',{name:'Explore this place ↗'})).toBeVisible();
 await page.getByRole('button',{name:'Explore this place ↗'}).click();
 await expect(page.getByText('The kind of coastline you remember.')).toBeVisible();
});

test('photo library clearly attributes exact locations and area imagery',async({page})=>{
 await page.goto('/');
 await page.getByRole('button',{name:'View photographers & image licences ↗'}).click();
 await expect(page.getByText('Real places. Real photographers.')).toBeVisible();
 await expect(page.getByText('Fabio Achilli')).toBeVisible();
 await page.getByRole('button',{name:'WANDER home'}).click();
 await page.getByRole('button',{name:'Open Silver Beach'}).click();
 await expect(page.getByText('PHOTOGRAPHED HERE').first()).toBeVisible();
 await expect(page.getByText('Fabio Achilli / Wikimedia Commons').first()).toBeVisible();
 await page.getByRole('button',{name:'← Back to Discover'}).click();
 await page.getByRole('button',{name:'Open Coco Tam’s'}).click();
 await expect(page.getByText('DESTINATION IMAGE · NOT VENUE').first()).toBeVisible();
});
