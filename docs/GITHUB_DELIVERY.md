# GitHub Delivery

Use these commands after choosing a GitHub username or organization:

```bash
git init
git add .
git commit -m "Build Soryen AI Stellar escrow marketplace"
gh repo create soryen-ai --public --source=. --remote=origin --push
```

If `gh` is not authenticated:

```bash
git remote add origin https://github.com/SercanGlr/soryen-ai.git
git branch -M main
git push -u origin main
```

Submit the public GitHub URL on Rise In.
