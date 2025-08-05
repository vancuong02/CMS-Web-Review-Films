// Lưu ý: Role Id Đang kết thúc ở id = 112

export type TPermission = {
    id: number;
    roles: any;
};

export const PERMISSIONS = {
    Dashboard: {
        id: 32,
        roles: {
            view: 1 // View dashboard
        }
    },
    System: {
        id: 5,
        roles: {
            view: 2 // View system
        }
    },
    Users: {
        id: 14,
        roles: {
            view: 3, // List users
            create: 4, // Create user
            update: 5, // Update user
            delete: 6, // Delete user
            detail: 7, // View user detail
            resetPassword: 83 // Reset password
        }
    },
    UserGroups: {
        id: 15,
        roles: {
            view: 8, // List user groups
            create: 9, // Create user group
            update: 10, // Update user group
            delete: 11, // Delete user group
            updateUsers: 12 // Update users in group
        }
    },
    Banners: {
        id: 31,
        roles: {
            view: 13, // List banners
            create: 14, // Create banner
            update: 15, // Update banner
            delete: 16, // Delete banner
            detail: 81 // View banner detail
        }
    },
    Popups: {
        id: 109,
        roles: {
            view: 17, // List popups
            create: 18, // Create popup
            update: 19, // Update popup
            delete: 20, // Delete popup
            detail: 21 // View popup detail
        }
    },

    PageManagement: {
        id: 104,
        roles: {
            view: 22, // List pages
            create: 23, // Create page
            update: 24, // Update page
            delete: 25, // Delete page
            detail: 26, // View page detail
            activePage: 27, // Active page
            showPageItem: 28, // Show page item
            inActivePage: 84, // Inactive page
            orderPage: 85, // Order page

            viewPageItem: 108, // View page item
            createPageItem: 109, // Create page item
            updatePageItem: 110, // Update page item
            deletePageItem: 111, // Delete page item
            orderPageItem: 112 // Order page item
        }
    },

    MovieManagement: {
        id: 102,
        roles: {
            view: 29, // View movies
            create: 30, // Create movie
            update: 31, // Update movie
            delete: 32, // Delete movie
            detail: 33, // View movie detail
            unPublic: 34, // Unpublic movie
            approval: 35, // Approval movie
            episode: 82, // Manage episodes
            importTmdb: 86, // Import TMDB
            importTmdbTv: 87 // Import TMDB TV
        }
    },

    CommentManagement: {
        id: 101,
        roles: {
            view: 36, // View comments
            detail: 37, // View comment detail
            block: 39, // Block comment
            unBlock: 41, // Unblock comment
            delete: 40 // Delete comment
        }
    },

    Customers: {
        id: 105,
        roles: {
            view: 42, // View customers
            detail: 43, // View customer detail

            customerInfo: 89, // Customer info
            compensatePool: 90, // Compensate pool
            compensateSpin: 91, // Compensate spin
            compensateCode: 92, // Compensate draw
            enableVip: 93, // Enable VIP
            unlockRating: 94, // Unlock rating
            customerComment: 95, // Customer comment
            detailCustomerComment: 96, // Detail customer comment
            blockCustomerComment: 97, // Block customer comment
            deleteCustomerComment: 98, // Delete customer comment
            customerRate: 99, // Customer rate
            customerFavorites: 100, // Customer favorite
            customerTransactions: 101, // Customer transaction
            customerRewardSpins: 102, // Customer reward spin
            customerRewardDraw: 103, // Customer reward draw
            customerSpinHistory: 104, // Customer spin history
            customerCodes: 105, // Customer draw history
            customerSms: 106, // Customer code history
            customerLoyaltyHistory: 107 // Customer loyalty history
        }
    },

    Transactions: {
        id: 110,
        roles: {
            view: 44, // View transactions
            exportExcel: 45 // Export transactions to Excel
        }
    },

    LuckyEventManagement: {
        id: 106,
        roles: {
            view: 46 // View lucky event
        }
    },

    LuckySpin: {
        id: 108,
        roles: {
            viewLuckySpin: 47, // View lucky spin
            createLuckySpin: 48, // Create lucky spin
            updateLuckySpin: 49, // Update lucky spin
            activeLuckySpin: 50, // Active lucky spin
            inActiveLuckySpin: 51, // Inactive lucky spin
            detailLuckySpin: 52, // View lucky spin detail
            viewLuckySpinHistory: 53, // View lucky spin history
            viewLuckySpinResult: 54 // View lucky spin result
        }
    },

    LuckyDraw: {
        id: 107,
        roles: {
            viewLuckyDraw: 55, // View lucky spin
            createLuckyDraw: 56, // Create lucky spin
            updateLuckyDraw: 57, // Update lucky spin
            detailLuckyDraw: 58, // View lucky spin detail
            listPool: 59, // List pool
            listPrizeTier: 60, // List prize tier
            deleteLuckyDraw: 61, // Delete lucky draw
            viewLuckyDrawHistory: 62, // View lucky spin history
            viewLuckyDrawCode: 63, // View lucky spin result

            // @@@ Pool Lucky Draw
            createPoolLuckyDraw: 114, // Create pool lucky draw
            listCodePool: 115, // List code pool
            deletePoolLuckyDraw: 116, // Delete pool lucky draw
            configPoolDetail: 117, // Config pool detail
            drawPoolDetail: 118, // Draw pool detail

            // @@@ Prize Tier
            createPrizeTier: 119, // Create prize tier
            updatePrizeTier: 120, // Update prize tier
            deletePrizeTier: 121, // Delete prize tier
            addPrize: 122 // Add prize
        }
    },

    Categories: {
        id: 100,
        roles: {
            viewCategory: 64, // List categories
            createCategory: 65, // Create category
            addMovieCategory: 66, // Add movie category
            viewMovieCategory: 67, // View movie category

            viewCategoryDynamic: 68, // View category
            createCategoryDynamic: 69, // Create category dynamic
            updateCategoryDynamic: 70, // Update category dynamic
            deleteCategoryDynamic: 71, // Delete category dynamic
            viewCategoryDynamicDetail: 72 // View category dynamic detail
        }
    },

    CardManagement: {
        id: 111,
        roles: {
            viewUnusedCard: 73, // View unused card
            createUnusedCard: 74, // Create unused card
            updateUnusedCard: 75, // Update unused card
            deleteUnusedCard: 76, // Delete unused card
            downloadUnusedCard: 77, // Download unused card
            importUnusedCard: 78, // Import unused card
            viewUseCard: 88 // View use card
        }
    },

    Loyalty: {
        id: 112,
        roles: {
            view: 79, // View loyalty
            exportExcel: 123 // Export loyalty to Excel
        }
    },

    Sms: {
        id: 113,
        roles: {
            view: 80 // View sms
        }
    }
};
