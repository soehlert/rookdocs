import { visit } from 'unist-util-visit';
import type { Heading, PhrasingContent, Root } from 'mdast';

// Plugin to remove inline code (backticks) from headings
export function remarkCleanHeadings() {
    return (tree: Root) => {
        visit(tree, 'heading', (node: Heading) => {
            if (node.children && node.children.length > 0) {
                node.children = node.children.map((child: PhrasingContent): PhrasingContent => {
                    if (child.type === 'inlineCode') {
                        return { type: 'text', value: child.value };
                    }
                    return child;
                });
            }
        });
    };
}
