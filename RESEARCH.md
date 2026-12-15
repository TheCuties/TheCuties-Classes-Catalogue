# Firebase Authentication

### What's the Concept
Firebase Authentication is a cloud-based authentication service that allows applications to securely verify a user's identity.
It supports multiple sign-in methods, including Google Sign-In, email and password, and other identity providers.

#### Firebase Authentication
- **Google Sign-In**: Allows users to to log into an application using their Google account
- **User ID (UID)**: A unique ID assigned to each user to connect them to their stored data
- **User Information**: Provides details such as the user’s name, email, and profile picture
- **Sign-In Status**:  Keeps track of whether a user is signed in or signed out
- **Firebase Authentication**: A service that allows applications to verify users’ identities in a secure manner

#### Cloud Firestore
- **Database**: An organized place to store, manage, and retrieve information
- **Firebase**: Google’s tool for building and managing apps
- **Cloud Firestore**: Stores applications information in documents and collections
- **Structured Query Language (SQl)**: A language used to store, retrieve, and manage data into tables
- **NoSQL**: Stores data in flexible formats instead of tables (ex. Key-value pairs)   
- **Security Rules**: Controls who can access the data

### What Problem Does it Solve
Authentication is important because web applications need a secure way to identify users. 
Knowing a user's identity allows an app to save user data in the cloud and provide the same personalized experience across all of the user's devices. 
Firebase Authentication solves this problem by providing a secure and reliable system for verifying user identities without requiring developers to build
their own authentication systems. Firebase Authentication provides backend services, easy-to-use SDKs, and UI libraries to authenticate users. 
It also supports authentication using passwords, phone numbers, federated identity providers like Google, Facebook and Twitter, and more making
it easier for users to access an application. 

### How it works
Firebase user authentication works by getting authentication credentials from the user and sending them to Firebase Authentication SDK for verification.
The authentication credentials can include the user’s email address and password or an OAuth token from an identity provider such as Google. 
Firebase then verifies those credentials and if they are valid, it signs the user into the existing account or creates a new account if one doesn’t already exist.
The application receives information about the user’s profile such as name, id, and profile picture. This information can be used to identify users and 
personalize their experience.

### Setting up Firebase Authentication
To use Firebase Authentication, first, create a project through the Firebase console. Authentication can be enabled from the ‘Authentication’ section 
of the console, where Google sign in or email/password sign in can be configured. Firebase manages everything related to users, authentication, and providers.
There are also tools for viewing registered users, managing sign-in methods, and configuring features such as email verification and password recovery.

### Why was it Chosen over the Alternatives
- We chose Firebase Authentication because we were already using Firebase for our course API. Since we were already familiar with it, it was easy to set up and it kept everything in one place.
- Firebase provides Google sign in through its SDK, which allowed us to easily add it into our code.
- Another reason we chose Firebase Authentication is because it came with a free plan option which allows up to 3,000 daily active users which is more than enough for this project.
- An alternative we could have chosen is Auth0 which is good and even allows us to go up to 25,000 monthly active users, but it would run as a new, separate service we would need to set up and manage.
- The last alternative would be building our own authentication system which would need to handle passwords, sessions, tokens, etc. which was not realistic given our time constraints during exam season.

### References
- https://firebase.google.com/docs/auth
- https://medium.com/swlh/firebase-101-authentication-6aaa874aa7c4
- https://medium.com/@kaium.uddin2909/firebase-authentication-everything-you-need-to-know-da9bb07d5000
- https://firebase.google.com/docs/auth/limits
- https://auth0.com/pricing

