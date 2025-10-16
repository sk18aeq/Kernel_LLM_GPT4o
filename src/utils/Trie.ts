export class TrieNode {
  children: Map<string, TrieNode> = new Map();
  accountUrls: Set<string> = new Set();
}

export class Trie {
  private root = new TrieNode();

  public insert(name: string, accountUrl: string) {
    let node = this.root;
    for (const ch of name.toLowerCase()) {
      if (!node.children.has(ch)) node.children.set(ch, new TrieNode());
      node = node.children.get(ch)!;
      node.accountUrls.add(accountUrl);
    }
  }

  public searchPrefix(prefix: string): string[] {
    let node = this.root;
    for (const ch of prefix.toLowerCase()) {
      if (!node.children.has(ch)) return [];
      node = node.children.get(ch)!;
    }
    return [...node.accountUrls];
  }
}
