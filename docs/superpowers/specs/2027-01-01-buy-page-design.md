# Buy page (search results) redesign

Approved by the user on 2027-01-01 ("ok").

## Intent
Make the Buy page (`/search?transactionType=BUY`, also used for Rent and Commercial) follow the layout of a
large Indian portal's sale listing page, in EstateFlow's own palette (black/white/grey with gold accents)
and words. No third-party name, logo or copy.

## Layout
1. Sticky top bar: city dropdown (hero's CityDropdown), locality search, Budget, BHK and Property type dropdowns.
2. Breadcrumb (Home › Buy › City), H1 "Homes for sale in City", "Showing N homes", Sort
   (Relevance, Price low–high, Price high–low, Newest, Area large–small).
3. Quick pills: All, Ready to move, Under construction, New launch, Resale, Owner listed, Verified only.
4. Left filters (lg+): budget min/max, BHK chips, property type, area range, possession, posted by,
   furnishing, Clear all.
5. Horizontal result cards: photo (photo count, Verified badge) | price + ₹/sq ft, "3 BHK apartment for sale
   in Kondapur", facts (BHK, baths, sq ft, possession, facing), agent + rating, Contact (enquiry popup),
   WhatsApp, Shortlist, Compare.
6. "New projects in City" strip after the 4th result.
7. Right rail (xl+): popular localities, budget links, free valuation card.
8. "Show more homes", 12 at a time.
9. Filters live in the URL query string.
10. Phones: Filters button opens the left filters in a bottom sheet; Sort beside it.

## Calls made (mine)
- About 20 more demo sale listings across both cities; derived demo details (possession, furnishing,
  facing, posted by, photo count) are computed deterministically from the listing.
- Left out: metro / travel-time search, auctions, voice search.
- Homepage keeps showing at most 6 featured listings.
