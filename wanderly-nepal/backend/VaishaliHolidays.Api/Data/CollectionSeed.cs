using VaishaliHolidays.Api.Features.Collections;

namespace VaishaliHolidays.Api.Data;

public static class CollectionSeed
{
    public static void Seed(AppDbContext db)
    {
        if (db.Collections.Any())
        {
            return;
        }

        var collections = new[]
        {
            new Collection
            {
                Id = "mountain-escapes",
                Name = "Mountain escapes",
                Kicker = "Collection · 2 trips",
                Title = "Himalayan sunrises.<br /><em>Zero guesswork.</em>",
                Image = "/images/collection-mountain-600.webp",
                ImageLarge = "/images/collection-mountain-800.webp",
                ImageW = 800,
                ImageH = 533,
                ImageAlt = "Sunrise lighting up the peaks of the Annapurna range in Nepal",
                Description = "For travellers who wake up early for the view. These trips stay in the middle hills of Nepal — a slow sunrise over Phewa Lake in Pokhara, or the classic Poon Hill trail above the rhododendron forest. Our Nepali guides set an easy pace, watch the weather and take care of permits, teahouses and transport for you.",
                BestTime = "Mar–May & Oct–Nov",
                Length = "4–5 days",
                Highlights = ["Sunrise views of Annapurna and Machhapuchhre", "Trails gentle enough for first-time trekkers", "Licensed Nepali guides born in the hills", "Cosy teahouses and warm dal-bhat"],
                Published = true,
                SortOrder = 0,
            },
            new Collection
            {
                Id = "culture-heritage",
                Name = "Culture & heritage",
                Kicker = "Collection · 2 trips",
                Title = "Old streets.<br /><em>Living stories.</em>",
                Image = "/images/collection-culture-600.webp",
                ImageLarge = "/images/collection-culture-800.webp",
                ImageW = 800,
                ImageH = 533,
                ImageAlt = "Boudhanath Stupa with prayer flags in Kathmandu under a clear blue sky",
                Description = "For travellers who love old walls, busy courtyards and stories told by the people who live them. Walk the royal squares of Kathmandu, Patan and Bhaktapur with a local historian, then head south to the quiet gardens of Lumbini and the hill lanes of Palpa. Expect temples, home-cooked food and plenty of time to look around.",
                BestTime = "Oct–Mar",
                Length = "3–4 days",
                Highlights = ["Local historians and Newari hosts", "UNESCO temples and hidden courtyards", "Home-cooked Newari and Thakali meals", "Easy walking, good for all ages"],
                Published = true,
                SortOrder = 1,
            },
            new Collection
            {
                Id = "wild-adventures",
                Name = "Wild adventures",
                Kicker = "Collection · 2 trips",
                Title = "Wild trails.<br /><em>Real goosebumps.</em>",
                Image = "/images/collection-wild-600.webp",
                ImageLarge = "/images/collection-wild-800.webp",
                ImageW = 800,
                ImageH = 800,
                ImageAlt = "A greater one-horned rhinoceros grazing in tall grass in Chitwan National Park",
                Description = "For travellers who want a story to bring home. Spot a one-horned rhino from a dugout canoe in Chitwan, or walk the Khumbu trail all the way to Everest Base Camp with a Sherpa team. Park fees, permits, safety and small-group care are always part of the plan.",
                BestTime = "Mar–May & Oct–Dec",
                Length = "3–12 days",
                Highlights = ["Licensed naturalists and Sherpa guides", "National park fees and permits included", "Small groups with flexible daily plans", "River, jungle and high Himalaya"],
                Published = true,
                SortOrder = 2,
            },
        };

        db.Collections.AddRange(collections);
        db.SaveChanges();
    }
}