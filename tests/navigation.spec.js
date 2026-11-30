const {test,expect}=require('@playwright/test');

test('all primary sections and navigation work',async({page})=>{
 await page.goto('/');
 await expect(page.getByText('There is more out there.')).toBeVisible();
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
 await expect(page.getByText('There is more out there.')).toBeVisible();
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

test('globe portal reveals navigation and keeps mobile viewport usable',async({page})=>{
 await page.setViewportSize({width:390,height:844});
 await page.goto('/');
 await expect(page.getByRole('button',{name:'Explore the interactive map'})).toBeVisible();
 await expect(page.getByRole('button',{name:'My trips',exact:true})).toBeVisible();
 await expect(page.getByRole('button',{name:'Save discoveries',exact:true})).toBeVisible();
 const overflow=await page.evaluate(()=>document.documentElement.scrollWidth-window.innerWidth);
 expect(overflow).toBeLessThanOrEqual(1);
 await page.getByRole('button',{name:'My trips',exact:true}).click();
 await expect(page.getByText('My Trips',{exact:true})).toBeVisible();
});

test('exploded Earth interaction can disassemble, reassemble, and replay',async({page})=>{
 await page.goto('/');
 const trigger=page.getByRole('button',{name:'EXPLORE THE WORLD WITHIN'});
 await expect(trigger).toBeVisible();
 await trigger.click();
 await expect(page.getByRole('button',{name:'REASSEMBLE THE WORLD'})).toHaveAttribute('aria-pressed','true');
 await page.getByRole('button',{name:'REASSEMBLE THE WORLD'}).click();
 await expect(trigger).toHaveAttribute('aria-pressed','false');
 await page.getByRole('button',{name:'Replay Earth opening animation'}).click();
 await expect(trigger).toBeVisible();
});

test('three-dimensional globe canvas mounts and exploded Earth control remains usable',async({page})=>{
 await page.goto('/');
 const canvas=page.locator('.gx-real-earth canvas');
 await expect(canvas).toBeVisible({timeout:20000});
 const size=await canvas.boundingBox();
 expect(size?.width).toBeGreaterThan(150);
 expect(size?.height).toBeGreaterThan(200);
 await page.getByRole('button',{name:'EXPLORE THE WORLD WITHIN'}).click();
 await expect(page.getByRole('button',{name:'REASSEMBLE THE WORLD'})).toHaveAttribute('aria-pressed','true');
});
