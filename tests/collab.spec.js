const {test,expect}=require('@playwright/test');
test('Collab is accessible on a phone and guest can switch account forms',async({page})=>{
 await page.setViewportSize({width:390,height:844});
 await page.goto('/collab');
 await expect(page.getByText('Collab.',{exact:true})).toBeVisible();
 await expect(page.getByRole('button',{name:'Sign in',exact:true})).toBeDisabled();
 await page.getByRole('button',{name:'Register',exact:true}).click();
 await expect(page.getByRole('button',{name:'Create account',exact:true})).toBeVisible();
 await page.getByRole('button',{name:'Reset password',exact:true}).click();
 await expect(page.getByRole('button',{name:'Send reset email',exact:true})).toBeVisible();
 expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(391);
});
