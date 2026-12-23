const {test,expect}=require('@playwright/test');

test('all primary sections and navigation work',async({page})=>{
 await page.goto('/');
 await expect(page.getByText('There is more out there.')).toBeVisible();
 await expect(page.getByText('Places worth finding')).toHaveCount(0);
 await page.getByRole('button',{name:'Explore the interactive map'}).click();
 await expect(page.getByText('The world, recommended.')).toBeVisible();
 await page.getByRole('button',{name:'Creators',exact:true}).first().click();
 await expect(page.getByText('Good places. Great people.')).toBeVisible();
 await page.getByRole('button',{name:'Contribute',exact:true}).first().click();
 await expect(page.getByText('Every place has a story.')).toBeVisible();
 await page.getByRole('button',{name:'My Profile',exact:true}).first().click();
 await expect(page.getByText('My Wander.')).toBeVisible();
 await page.getByRole('button',{name:'Open Discovery Inbox',exact:true}).first().click();
 await expect(page.getByText('Discovery Inbox.')).toBeVisible();
 await page.getByRole('button',{name:'WANDER home'}).click();
 await expect(page.getByText('There is more out there.')).toBeVisible();
});

test('destination and search buttons lead to relevant content',async({page})=>{
 await page.goto('/discover');
 await page.getByRole('button',{name:'Explore Phuket'}).click();
 await expect(page.getByText('Phuket', {exact:true}).first()).toBeVisible();
 await expect(page.getByText('Phuket Old Town').first()).toBeVisible();
 await page.getByRole('button',{name:'Discover',exact:true}).first().click();
 await page.getByPlaceholder('Search an island, beach, restaurant or stay…').fill('notarealplace');
 await expect(page.getByText('No matches this time.')).toBeVisible();
 await page.getByRole('button',{name:'Clear filters'}).click();
 await expect(page.getByText('Places worth finding')).toBeVisible();
});

test('save a location and import an inbox link',async({page})=>{
 await page.goto('/discover');
 await page.getByRole('button',{name:'Save place'}).first().click();
 await page.getByRole('button',{name:'My Profile',exact:true}).first().click();
 await expect(page.getByText('1', {exact:true}).first()).toBeVisible();
 await page.getByRole('button',{name:'Open Discovery Inbox',exact:true}).first().click();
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

test('inbox profile links follow Wander creators and saved reels become trip ideas',async({page})=>{
 await page.goto('/inbox');
 const input=page.getByPlaceholder('Paste an Instagram / TikTok / YouTube link');
 const submit=page.getByRole('button',{name:'Import to my inbox →'});
 await input.fill('https://flaaasssh.github.io/Wander/creator/creator');
 await submit.click();
 const follow=page.getByRole('button',{name:'Follow Island guide (demo)',exact:true});
 await follow.click();
 await expect(page.getByRole('button',{name:'✓ Following',exact:true})).toBeVisible();
 await page.reload();
 await expect(page.getByRole('button',{name:'✓ Following',exact:true})).toBeVisible();
 await input.fill('Silver Beach https://www.instagram.com/reel/SamuiTrip/?igsh=abc');
 await submit.click();
 await page.getByRole('button',{name:'Review & save',exact:true}).click();
 await page.getByRole('button',{name:'Save place to my map',exact:true}).click();
 await page.getByRole('button',{name:'Add to trip',exact:true}).click();
 await page.getByPlaceholder('Trip name').fill('Samui getaway');
 await page.getByPlaceholder('Start YYYY-MM-DD',{exact:true}).fill('2027-01-01');
 await page.getByPlaceholder('End YYYY-MM-DD',{exact:true}).fill('2027-01-05');
 await page.getByRole('button',{name:'Create trip',exact:true}).click();
 await page.getByRole('button',{name:'Add idea to Samui getaway',exact:true}).click();
 await page.getByRole('button',{name:'Put on a day',exact:true}).click();
 await page.getByPlaceholder('Date YYYY-MM-DD (blank to unschedule)').fill('2027-01-03');
 await page.getByRole('button',{name:'Save day',exact:true}).click();
 await expect(page.getByText('2027-01-03',{exact:true})).toBeVisible();
});

test('editorial story opens place details and can be saved',async({page})=>{
 await page.goto('/discover');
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

test('globe recommendations fade out before the app sections on mobile',async({page})=>{
 await page.setViewportSize({width:375,height:667});
 await page.emulateMedia({reducedMotion:'reduce'});
 await page.goto('/');
 const portal=page.getByRole('region',{name:'WANDER globe introduction'});
 await expect(portal.getByRole('button',{name:"Open Fisherman's Village"})).toBeInViewport();
 await expect(portal.getByRole('link',{name:'Island guide (demo)'}).first()).toBeInViewport();
 await portal.getByRole('button',{name:'Next discovery'}).click();
 await expect(portal.getByRole('button',{name:'Open Mount Fuji'})).toBeInViewport();
 const trips=page.getByRole('button',{name:'Open My trips',exact:true});
 await trips.scrollIntoViewIfNeeded();
 await expect(trips).toBeInViewport();
 await expect(portal.getByRole('button',{name:'Open Mount Fuji'})).toBeHidden();
 await trips.click();
 await expect(page.getByText('My Trips',{exact:true})).toBeVisible();
 await expect(page).toHaveURL(/\/trips$/);
 await page.reload();
 await expect(page.getByText('My Trips',{exact:true})).toBeVisible();
 await page.goto('/mine?tab=Trips');
 await expect(page).toHaveURL(/\/trips$/);
});

test('a recommendation rotates in automatically with a geographic connector',async({page})=>{
 await page.goto('/');
 const portal=page.getByRole('region',{name:'WANDER globe introduction'});
 await expect(portal.getByRole('button',{name:"Open Fisherman's Village"})).toBeVisible();
 const connector=portal.locator('.gx-connector');
 await expect(connector).toBeVisible();
 await expect(connector.locator('circle')).toHaveAttribute('cx',/^[1-9]/);
 await expect(portal.getByRole('button',{name:'Open Mount Fuji'})).toBeVisible({timeout:10000});
 await expect(connector).toBeVisible();
});

test('the globe discovery sequence includes ocean stops and loops to Thailand',async({page})=>{
 await page.emulateMedia({reducedMotion:'reduce'});
 await page.goto('/');
 const portal=page.getByRole('region',{name:'WANDER globe introduction'});
 const next=portal.getByRole('button',{name:'Next discovery'});
 let side='left';
 await expect(portal.locator('.gx-story')).toHaveClass(/gx-story-left/);
 for(const name of ['Mount Fuji','Milford Sound','Suva','Bora Bora','Grand Canyon South Rim','Santa Cruz Island','Willemstad','Christ the Redeemer','Ponta Delgada','Eiffel Tower','Table Mountain','Zanzibar','La Digue','Hulhulé',"Fisherman's Village"]){
  await next.click();
  await expect(portal.getByRole('button',{name:`Open ${name}`,exact:true})).toBeVisible();
  side=side==='left'?'right':'left';
  await expect(portal.locator('.gx-story')).toHaveClass(`gx-story gx-story-${side}`);
 }
});

test('exploded Earth interaction can disassemble and reassemble',async({page})=>{
 await page.goto('/');
 const trigger=page.getByRole('button',{name:'Explore the world within'});
 await expect(trigger).toBeVisible();
 await trigger.click();
 await expect(page.getByRole('button',{name:'Reassemble the world'})).toHaveAttribute('aria-pressed','true');
 await expect(page.getByRole('img',{name:/Earth separated into North America/})).toBeVisible();
 await expect(page.getByRole('heading',{name:'Seven continents'})).toBeVisible();
 await page.getByRole('button',{name:'Reassemble the world'}).click();
 await expect(trigger).toHaveAttribute('aria-pressed','false');
});

test('three-dimensional globe canvas mounts and exploded Earth control remains usable',async({page})=>{
 await page.goto('/');
 const canvas=page.locator('.gx-real-earth canvas');
 await expect(canvas).toBeVisible({timeout:20000});
 const size=await canvas.boundingBox();
 expect(size?.width).toBeGreaterThan(150);
 expect(size?.height).toBeGreaterThan(200);
 await page.getByRole('button',{name:'Explore the world within'}).click();
 await expect(page.getByRole('button',{name:'Reassemble the world'})).toHaveAttribute('aria-pressed','true');
});

test('the globe connects discoveries and separates into seven continents without WebGL',async({page})=>{
 await page.addInitScript(()=>{
  const getContext=HTMLCanvasElement.prototype.getContext;
  HTMLCanvasElement.prototype.getContext=function(type,...args){
   return type.startsWith('webgl')?null:getContext.call(this,type,...args);
  };
 });
 await page.emulateMedia({reducedMotion:'reduce'});
 await page.goto('/');
 const portal=page.getByRole('region',{name:'WANDER globe introduction'});
 const connector=portal.locator('.gx-connector');
 await expect(connector).toBeVisible();
 await expect(connector.locator('line')).toHaveAttribute('x2',/^[1-9]/);
 await portal.getByRole('button',{name:'Explore the world within'}).click();
 await expect(portal.locator('.gx-fallback-piece')).toHaveCount(7);
 await expect(portal.getByText('Antarctica',{exact:true})).toBeVisible();
 await portal.getByRole('button',{name:'Reassemble the world'}).click();
 await expect(connector).toBeVisible();
});
