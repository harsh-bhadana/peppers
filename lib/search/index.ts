import { algoliasearch } from "algoliasearch";
import { menuItems, type MenuItem } from "@/app/data/menu";
import { branches, type Branch } from "@/app/data/branches";
import { getEnv, isAlgoliaConfigured } from "../env";

export interface SearchHitMenu {
  id: string;
  name: string;
  description: string;
  category: string;
  subcategory?: string;
  bestseller?: boolean;
  spicy?: boolean;
}

export interface SearchResults {
  provider: "algolia" | "local";
  menu: SearchHitMenu[];
  branches: Branch[];
}

export const ALGOLIA_MENU_INDEX = "peppers_menu";
export const ALGOLIA_BRANCHES_INDEX = "peppers_branches";

function searchLocal(query: string, limit: number): SearchResults {
  const q = query.trim().toLowerCase();
  if (!q) {
    return { provider: "local", menu: [], branches: [] };
  }

  const matchedMenu = menuItems
    .filter(
      (item: MenuItem) =>
        item.name.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        (item.subcategory?.toLowerCase().includes(q) ?? false)
    )
    .slice(0, limit)
    .map((item) => ({
      id: item.id,
      name: item.name,
      description: item.description,
      category: item.category,
      subcategory: item.subcategory,
      bestseller: item.bestseller,
      spicy: item.spicy,
    }));

  const matchedBranches = branches
    .filter(
      (branch) =>
        branch.name.toLowerCase().includes(q) ||
        branch.state.toLowerCase().includes(q)
    )
    .slice(0, limit);

  return {
    provider: "local",
    menu: matchedMenu,
    branches: matchedBranches,
  };
}

/** Searches menu items and branches via Algolia when configured, with graceful local fallback. */
export async function searchCatalog(
  query: string,
  limit = 10
): Promise<SearchResults> {
  const q = query.trim();
  if (!q) {
    return {
      provider: isAlgoliaConfigured() ? "algolia" : "local",
      menu: [],
      branches: [],
    };
  }

  if (!isAlgoliaConfigured()) {
    return searchLocal(q, limit);
  }

  const env = getEnv();
  try {
    const client = algoliasearch(
      env.NEXT_PUBLIC_ALGOLIA_APP_ID!,
      env.NEXT_PUBLIC_ALGOLIA_SEARCH_KEY!
    );

    const response = await client.search({
      requests: [
        { indexName: ALGOLIA_MENU_INDEX, query: q, hitsPerPage: limit },
        { indexName: ALGOLIA_BRANCHES_INDEX, query: q, hitsPerPage: limit },
      ],
    });

    const menuResult = response.results[0];
    const branchResult = response.results[1];

    const menuHits =
      "hits" in menuResult
        ? (menuResult.hits as unknown as SearchHitMenu[])
        : [];
    const branchHits =
      "hits" in branchResult ? (branchResult.hits as unknown as Branch[]) : [];

    return {
      provider: "algolia",
      menu: menuHits,
      branches: branchHits,
    };
  } catch (err) {
    console.warn("Algolia search failed, falling back to local filter:", err);
    return searchLocal(q, limit);
  }
}
