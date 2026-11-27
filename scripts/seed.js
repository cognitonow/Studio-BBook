"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __generator = (this && this.__generator) || function (thisArg, body) {
    var _ = { label: 0, sent: function() { if (t[0] & 1) throw t[1]; return t[1]; }, trys: [], ops: [] }, f, y, t, g = Object.create((typeof Iterator === "function" ? Iterator : Object).prototype);
    return g.next = verb(0), g["throw"] = verb(1), g["return"] = verb(2), typeof Symbol === "function" && (g[Symbol.iterator] = function() { return this; }), g;
    function verb(n) { return function (v) { return step([n, v]); }; }
    function step(op) {
        if (f) throw new TypeError("Generator is already executing.");
        while (g && (g = 0, op[0] && (_ = 0)), _) try {
            if (f = 1, y && (t = op[0] & 2 ? y["return"] : op[0] ? y["throw"] || ((t = y["return"]) && t.call(y), 0) : y.next) && !(t = t.call(y, op[1])).done) return t;
            if (y = 0, t) op = [op[0] & 2, t.value];
            switch (op[0]) {
                case 0: case 1: t = op; break;
                case 4: _.label++; return { value: op[1], done: false };
                case 5: _.label++; y = op[1]; op = [0]; continue;
                case 7: op = _.ops.pop(); _.trys.pop(); continue;
                default:
                    if (!(t = _.trys, t = t.length > 0 && t[t.length - 1]) && (op[0] === 6 || op[0] === 2)) { _ = 0; continue; }
                    if (op[0] === 3 && (!t || (op[1] > t[0] && op[1] < t[3]))) { _.label = op[1]; break; }
                    if (op[0] === 6 && _.label < t[1]) { _.label = t[1]; t = op; break; }
                    if (t && _.label < t[2]) { _.label = t[2]; _.ops.push(op); break; }
                    if (t[2]) _.ops.pop();
                    _.trys.pop(); continue;
            }
            op = body.call(thisArg, _);
        } catch (e) { op = [6, e]; y = 0; } finally { f = t = 0; }
        if (op[0] & 5) throw op[1]; return { value: op[0] ? op[1] : void 0, done: true };
    }
};
Object.defineProperty(exports, "__esModule", { value: true });
var faker_1 = require("@faker-js/faker");
var admin = require("firebase-admin");
var firestore_1 = require("firebase-admin/firestore");
// Initialize Firebase Admin SDK
if (!admin.apps.length) {
    admin.initializeApp({
        credential: admin.credential.applicationDefault(),
        // Use a server-only environment variable for the project ID
        projectId: process.env.FIREBASE_PROJECT_ID,
    });
}
var db = (0, firestore_1.getFirestore)();
var USER_COUNT = 10;
var PROVIDER_COUNT = 5;
var BOOKINGS_PER_PROVIDER = 5;
// --- Helper Functions ---
/**
 * Deletes all documents in a collection in batches.
 */
var deleteCollection = function (collectionRef, batchSize) { return __awaiter(void 0, void 0, void 0, function () {
    var query;
    return __generator(this, function (_a) {
        query = collectionRef.orderBy('__name__').limit(batchSize);
        return [2 /*return*/, new Promise(function (resolve, reject) {
                deleteQueryBatch(query, resolve).catch(reject);
            })];
    });
}); };
var deleteQueryBatch = function (query, resolve) { return __awaiter(void 0, void 0, void 0, function () {
    var snapshot, batch;
    return __generator(this, function (_a) {
        switch (_a.label) {
            case 0: return [4 /*yield*/, query.get()];
            case 1:
                snapshot = _a.sent();
                if (snapshot.size === 0) {
                    // When there are no documents left, we are done
                    resolve();
                    return [2 /*return*/];
                }
                batch = db.batch();
                snapshot.docs.forEach(function (doc) {
                    batch.delete(doc.ref);
                });
                return [4 /*yield*/, batch.commit()];
            case 2:
                _a.sent();
                // Recurse on the next process tick, to avoid hitting stack limits
                process.nextTick(function () {
                    deleteQueryBatch(query, resolve);
                });
                return [2 /*return*/];
        }
    });
}); };
// --- Main Seeding Function ---
var seedDatabase = function () { return __awaiter(void 0, void 0, void 0, function () {
    var collections, _i, collections_1, collection, users, providers, userBatch, providerBatch, userCount, i, userId, user, i, userId, providerUser, provider, bookings, reviews, clientUsers, bookingBatch, reviewBatch, _a, providers_1, provider, i, client, service, isPastBooking, bookingDate, startTime, createdAt, status_1, booking, review, providerUpdateBatch, _loop_1, _b, providers_2, provider, convoBatch, _c, providers_3, provider, client, conversationId, messages, i, sender, message, lastMessage, conversation, notificationBatch, _d, users_1, user, notification;
    return __generator(this, function (_e) {
        switch (_e.label) {
            case 0:
                console.log('Starting database seed...');
                // --- 1. Safety Check ---
                if (process.env.NODE_ENV === 'production' && process.env.FORCE_DELETE !== 'true') {
                    console.error('[Safety Check Failed] Not in a dev environment. Seeding aborted. ' +
                        'To override, set FORCE_DELETE=true.');
                    return [2 /*return*/];
                }
                // --- 2. Clear Existing Data ---
                console.log('Clearing existing data...');
                return [4 /*yield*/, db.listCollections()];
            case 1:
                collections = _e.sent();
                _i = 0, collections_1 = collections;
                _e.label = 2;
            case 2:
                if (!(_i < collections_1.length)) return [3 /*break*/, 5];
                collection = collections_1[_i];
                console.log("Deleting collection: ".concat(collection.id));
                return [4 /*yield*/, deleteCollection(collection, 500)];
            case 3:
                _e.sent();
                _e.label = 4;
            case 4:
                _i++;
                return [3 /*break*/, 2];
            case 5:
                console.log('Finished clearing data.');
                // --- 3. Generate Users & Providers ---
                console.log('Generating users and providers...');
                users = [];
                providers = [];
                userBatch = db.batch();
                providerBatch = db.batch();
                userCount = 0;
                // Create regular users
                for (i = 0; i < USER_COUNT; i++) {
                    userId = faker_1.faker.string.uuid();
                    user = {
                        id: userId,
                        name: faker_1.faker.person.fullName(),
                        email: faker_1.faker.internet.email(),
                        role: 'user',
                        createdAt: faker_1.faker.date.past().toISOString(),
                        profilePictureUrl: faker_1.faker.image.avatar(),
                        onboardingCompleted: true,
                        favouriteProviders: [],
                    };
                    users.push(user);
                    userBatch.set(db.collection('users').doc(userId), user);
                    userCount++;
                }
                // Create provider users and their provider profiles
                for (i = 0; i < PROVIDER_COUNT; i++) {
                    userId = faker_1.faker.string.uuid();
                    providerUser = {
                        id: userId,
                        name: faker_1.faker.person.fullName(),
                        email: faker_1.faker.internet.email(),
                        role: 'provider',
                        createdAt: faker_1.faker.date.past().toISOString(),
                        profilePictureUrl: faker_1.faker.image.avatar(),
                        onboardingCompleted: true,
                    };
                    users.push(providerUser);
                    userBatch.set(db.collection('users').doc(userId), providerUser);
                    userCount++;
                    provider = {
                        id: faker_1.faker.string.uuid(),
                        userId: userId,
                        name: faker_1.faker.company.name(),
                        bio: faker_1.faker.lorem.paragraph(),
                        services: Array.from({ length: faker_1.faker.number.int({ min: 1, max: 5 }) }, function () { return ({
                            id: faker_1.faker.string.uuid(),
                            name: faker_1.faker.commerce.productName(),
                            description: faker_1.faker.lorem.sentence(),
                            price: faker_1.faker.number.int({ min: 20, max: 300 }),
                            duration: faker_1.faker.helpers.arrayElement([30, 60, 90, 120]),
                        }); }),
                        profilePictureUrl: faker_1.faker.image.url(),
                        website: faker_1.faker.internet.url(),
                        isPublic: true,
                    };
                    providers.push(provider);
                    providerBatch.set(db.collection('providers').doc(provider.id), provider);
                }
                return [4 /*yield*/, userBatch.commit()];
            case 6:
                _e.sent();
                return [4 /*yield*/, providerBatch.commit()];
            case 7:
                _e.sent();
                console.log("Generated ".concat(userCount, " users and ").concat(providers.length, " providers."));
                // --- 4. Generate Bookings & Reviews ---
                console.log('Generating bookings and reviews...');
                bookings = [];
                reviews = [];
                clientUsers = users.filter(function (u) { return u.role === 'user'; });
                bookingBatch = db.batch();
                reviewBatch = db.batch();
                if (clientUsers.length > 0) {
                    for (_a = 0, providers_1 = providers; _a < providers_1.length; _a++) {
                        provider = providers_1[_a];
                        for (i = 0; i < BOOKINGS_PER_PROVIDER; i++) {
                            client = faker_1.faker.helpers.arrayElement(clientUsers);
                            service = faker_1.faker.helpers.arrayElement(provider.services);
                            isPastBooking = faker_1.faker.datatype.boolean();
                            bookingDate = isPastBooking ? faker_1.faker.date.past({ years: 1 }) : faker_1.faker.date.future({ years: 1 });
                            startTime = bookingDate;
                            createdAt = new Date(startTime.getTime() - faker_1.faker.number.int({ min: 1, max: 30 }) * 24 * 60 * 60 * 1000);
                            status_1 = isPastBooking
                                ? faker_1.faker.helpers.arrayElement(['completed', 'cancelled'])
                                : faker_1.faker.helpers.arrayElement(['confirmed', 'pending']);
                            booking = {
                                id: faker_1.faker.string.uuid(),
                                providerId: provider.id,
                                clientId: client.id,
                                serviceId: service.id,
                                startTime: startTime.toISOString(),
                                endTime: new Date(startTime.getTime() + service.duration * 60000).toISOString(),
                                status: status_1,
                                totalPrice: service.price,
                                createdAt: createdAt.toISOString(),
                            };
                            bookings.push(booking);
                            bookingBatch.set(db.collection('bookings').doc(booking.id), booking);
                            if (status_1 === 'completed') {
                                review = {
                                    id: faker_1.faker.string.uuid(),
                                    providerId: provider.id,
                                    clientId: client.id,
                                    bookingId: booking.id,
                                    rating: faker_1.faker.number.int({ min: 1, max: 5 }),
                                    comment: faker_1.faker.lorem.sentences(),
                                    createdAt: new Date(new Date(booking.endTime).getTime() + 86400000).toISOString(), // 1 day after booking
                                    author: client.name,
                                };
                                reviews.push(review);
                                reviewBatch.set(db.collection('reviews').doc(review.id), review);
                            }
                        }
                    }
                }
                return [4 /*yield*/, bookingBatch.commit()];
            case 8:
                _e.sent();
                return [4 /*yield*/, reviewBatch.commit()];
            case 9:
                _e.sent();
                console.log("Generated ".concat(bookings.length, " bookings and ").concat(reviews.length, " reviews."));
                // --- 5. Update Provider Review Counts & Ratings ---
                console.log('Updating provider review counts and ratings...');
                providerUpdateBatch = db.batch();
                _loop_1 = function (provider) {
                    var providerReviews = reviews.filter(function (r) { return r.providerId === provider.id; });
                    var reviewCount = providerReviews.length;
                    var rating = reviewCount > 0
                        ? providerReviews.reduce(function (acc, r) { return acc + r.rating; }, 0) / reviewCount
                        : 0;
                    providerUpdateBatch.update(db.collection('providers').doc(provider.id), {
                        reviewCount: reviewCount,
                        rating: parseFloat(rating.toFixed(1)),
                    });
                };
                for (_b = 0, providers_2 = providers; _b < providers_2.length; _b++) {
                    provider = providers_2[_b];
                    _loop_1(provider);
                }
                return [4 /*yield*/, providerUpdateBatch.commit()];
            case 10:
                _e.sent();
                console.log('Updated provider review data.');
                // --- 6. Generate Conversations & Messages ---
                console.log('Generating conversations and messages...');
                convoBatch = db.batch();
                if (clientUsers.length > 0) {
                    for (_c = 0, providers_3 = providers; _c < providers_3.length; _c++) {
                        provider = providers_3[_c];
                        client = faker_1.faker.helpers.arrayElement(clientUsers);
                        conversationId = faker_1.faker.string.uuid();
                        messages = [];
                        for (i = 0; i < faker_1.faker.number.int({ min: 5, max: 15 }); i++) {
                            sender = faker_1.faker.helpers.arrayElement([provider.userId, client.id]);
                            message = {
                                id: faker_1.faker.string.uuid(),
                                conversationId: conversationId,
                                senderId: sender,
                                text: faker_1.faker.lorem.sentence(),
                                isRead: true,
                                createdAt: faker_1.faker.date.recent({ days: 30 }).toISOString(),
                            };
                            messages.push(message);
                            convoBatch.set(db.collection('conversations').doc(conversationId).collection('messages').doc(message.id), message);
                        }
                        if (messages.length > 0) {
                            // Sort messages by date to find the most recent one
                            messages.sort(function (a, b) { return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(); });
                            lastMessage = messages[0];
                            conversation = {
                                id: conversationId,
                                participants: [provider.userId, client.id],
                                lastMessage: lastMessage,
                                unreadCount: 0,
                            };
                            convoBatch.set(db.collection('conversations').doc(conversationId), conversation);
                        }
                    }
                }
                return [4 /*yield*/, convoBatch.commit()];
            case 11:
                _e.sent();
                console.log('Generated conversations and messages.');
                // --- 7. Generate Notifications ---
                console.log('Generating notifications...');
                notificationBatch = db.batch();
                for (_d = 0, users_1 = users; _d < users_1.length; _d++) {
                    user = users_1[_d];
                    notification = {
                        id: faker_1.faker.string.uuid(),
                        userId: user.id,
                        message: 'Welcome to the platform! Your journey starts now.',
                        isRead: faker_1.faker.datatype.boolean(),
                        createdAt: new Date().toISOString(),
                        icon: 'party',
                        title: 'Welcome!'
                    };
                    notificationBatch.set(db.collection('notifications').doc(notification.id), notification);
                }
                return [4 /*yield*/, notificationBatch.commit()];
            case 12:
                _e.sent();
                console.log('Generated notifications.');
                console.log('\nDatabase seed complete! ');
                return [2 /*return*/];
        }
    });
}); };
seedDatabase().catch(function (error) {
    console.error('Error seeding database:', error);
    process.exit(1);
});
