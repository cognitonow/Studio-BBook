# Changelog

All notable changes to this project will be documented in this file.

## [Unreleased]

### Fixed
- Resolved TypeScript errors in the provider profile view related to the `Review` type.
- Prevented app crashes by adding fallbacks for missing author names in reviews.
- Ensured data integrity by providing a default value for the author field in the `getReviews` server action.

### Changed
- Refactored the `Review` data model to consolidate `clientName` and `author` into a single `author` field, removing redundancy.
- Updated the database logic to align with the new, simplified `Review` data model.
- Updated all related components to use the new `author` field, ensuring consistency across the codebase.
