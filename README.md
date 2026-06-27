###Title
You are required to build a fully functional, production-grade backend system for a customer support
platform called HelpHub. HelpHub lets corporate clients raise support tickets, attach supporting files,
exchange comments with support staff, and consult a curated knowledge base. Support staff triage
and resolve tickets; supervisors and administrators oversee the operation and read reports. This is a
backend-only project — there is no frontend. All interactions happen through API endpoints
consumed by tools such as Postman or curl.
You may use any relational or document database and any npm packages you find appropriate. You
will be evaluated on your architectural decisions, code quality, how carefully you handle failures and
authorisation, how seriously you treat security, and how complete and runnable your submission is.

###Project Requirements
The project must start with a single install command and a single start command.
It must include a README explaining how to install dependencies, configure environment
variables, run migrations and seeds, start the application, and run the tests.
Provide an example environment file listing every required variable with placeholder values.
All sensitive values must come from environment variables and must never appear hardcoded anywhere in the codebase.
All API responses must be in JSON, using consistent envelopes and HTTP status codes.

```json
http://localhost:3001/api/auth/register

{
    "name": "Govind Jha",
    "email":"govind.jha+client2@radixweb.com",
    "password":"Admin@123",
    "CompanyName":"OPS",
    "BillingReference":"Refs1254585"
}

http://localhost:3001/api/auth/login

{
    "email":"govind.jha+client2@radixweb.com",
    "password":"Admin@123",
}

http://localhost:3001/api/auth/me
{
    "email":"govind.jha+client2@radixweb.com",
    "password":"Admin@123",
}

{
    "email":"govind.jha+supervisor@radixweb.com",
    "password":"Admin@123"
}


http://localhost:3001/api/clients
http://localhost:3001/api/clients?verified=true
http://localhost:3001/api/clients?limit=2&page=1
http://localhost:3001/api/clients?CompanyName=OPS

http://localhost:3001/api/clients/:id

http://localhost:3001/api/clients/:id/verify
http://localhost:3001/api/clients/:id/deactivate


http://localhost:3001/api/tickets
{
    "Category":{
        "Name":"Category1",
        "Type":"ticket"
    },
    "Title": "Ticket 1",
    "Description": "This is Ticket 1",
    "Priority": "low"
}

http://localhost:3001/api/tickets
http://localhost:3001/api/tickets?Category=6a3fabe2904654502af87e9b

http://localhost:3001/api/tickets/:id


http://localhost:3001/api/tickets/:id/assign

http://localhost:3001/api/tickets/:id/status
http://localhost:3001/api/tickets/:id/attachments

http://localhost:3001/api/attachments/:id/download

http://localhost:3001/api/tickets/queue

http://localhost:3001/api/tickets/:id/comments
```