gonna use this as footnote for the new features.

for now we deal with mock data because backend shall be decided by yours truly. 

although you can base the mock data on PCCNET_SNIPPET_DATA - Sheet1.csv found under docs/text

btw these are the minimum requirements by my beneficiary:
- Manual work usually would be reassigning licenses for the students na dapat A3 na. Usually 2025-2026. Purpose lang ni A1 is for the old accounts. The usual password resets. Usual Account creations. 
- Repetitive naman is checking for risky users pero ito naman sa Entra ID side na eextract pa namin CSV file na may laman na risky sign ins 7 days ago. Another one na repetitive is ofcourse si license pa rin. Isa pala is checking if account exists and if may duplicates and blocked
- MS365 Office, MS Admin Center, MS Entra ID, A1 Licenses for Faculty, A1 Licenses for Students, A3 Licenses for Faculty, A3 Licenses for Students.

pages:
- dashboard (main landing page once user logged in, details a lot regarding the entirety of the data and not just one data/resource) priority other resources first before revamping this fully, add placeholder for now
* dashboard design can just be a simple welcome card at the center of the page, with buttons leading to other features.
* dashboard can reference the current user as well

- accounts (based on user table) is just one single table rendering a slice of the data, one at a time. default is 10. 
* table has pagination with buttons like [first] [prev] [<page number>] [next] [last] with lucide react icons
* table has search bar and filtering, still following 10 users per page rule.
* table columns are based on the columns in the snippet data as referenced earlier
* table data should have ?? cells if the data is not claened or in accordance to the ruleset for data noramlization and 
* the page will return a special ui if there is no data uploaded within the database, and will add a button redirecting to the migrate feature
* this page will be the only time a user table will be displayed, thats like the core part of the system for avoiding redundancy 
* the formatting can be that theres one card thats w-full to the page, giving general details about the accounts, then theres like a notebook-style tab card below it that would be the following:
1. index tab - all of the accounts classic table style
2. licenses tab - renders the accounts necessary personal info but strips of everything else in order to focus on the licenses. this means that the previous license feature opeartions in the first suggestion should be delegated here
3. anomalies (risky users) tab - renders the accounts necessary personal info but strips of everything else in order to focus on risk flags and other stuff 
4. duplicates tab - atp you already know the theme, this is based on account check feature

- sanitize (based on data cleaning) will contain all of the rules and parameters necessary and contains the operations/buttons regarding cleaning. basically the flow is that the user is allowed to clean the data automatically after checking in tickboxes what rules in the cleaning and pressing a button with a confiramtion model. 
* a progress bar will be indicated in the page (if possible the card that contains the parameters/tickboxes adn the operations will be replaced by the loading/progress bar) that has a special rule: cancelling within 5 seconds will abort the operation or else it will continue until it finishes
* this also displays its own special ui if there is no data within the database like in accounts page
* before loading the page, the system should first have check if the cleaning is even necessary like certain paremeters are already done i.e. department name detection is already mapped out properly so the department name detection tickbox isnt gonna be clickable and the card has sort of green border for it to indicate its complete
* u might ened to follow the same format as accounts of using notebook style tabs, as i plan to add the following
1. cleaning tab (which was emphasized above)
2. reset tab which basically log password reset requests by UPN and follow similar progress bar, parameter-based reset, as well as the 5-second rule, etc.

- migrate (based on imports feature) is responsible for the page of importing, exporting, and tracking the in and out of the data including the data, which account did it, an archive of the previous csvs
* page is responsible for an upload modal that will ingest csv that follows the format of the PCCNET csv attached in the project i.e. if it doesnt follow the column format of it, it gets rejected
* similarly exporting is gonna follow the same output as the importing, and importing modal displays details of the csv i.e. how many rows, cleaning parameters such as if Department Name Consistency or Missing Field Completions (indicated by percentage) etc
* since its gonna be archived in the database, there should be a card with a scrollable list containing the previous csvs that users can download or see basic information like size, date, user who uploaded, etc
* basically all pages that need the csv data to be present in the db are supposed to be redirected here 



additional: add a 'dev tool' overlay menu that will help in rendering different scenarios despite mock data. dev tool differs per page/feature.