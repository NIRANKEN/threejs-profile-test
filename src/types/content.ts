export interface Work {
  title: string;
  description: string;
  tags: string[];
  url: string;
  /** 文字版でのリンクの文言 */
  linkLabel: string;
  /** 文字版で先頭に並べる代表作 */
  featured: boolean;
}

export interface SkillGroup {
  category: string;
  items: string[];
}
