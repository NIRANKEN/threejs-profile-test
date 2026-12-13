# infra (AWS CDK)

`threejs-profile-test` フロントエンド（Viteの静的ビルド）を S3 + CloudFront にデプロイするための CDK スタック。

- **FrontendStack**: 非公開のS3バケット + CloudFront（Origin Access Control 経由でのみS3へアクセス）。ビルド成果物 (`../dist`) を `BucketDeployment` でアップロードし、デプロイの都度キャッシュを invalidate する。`siteDomain` context を渡した場合のみカスタムドメイン（Route53 Alias + ACM証明書）を有効化する。
- **CertificateStack**: `siteDomain` context 指定時のみ作成される、`us-east-1` 固定のACM証明書（DNS検証、Route53ホストゾーンへの委任）。CloudFrontは証明書だけ`us-east-1`必須という制約があるため、`FrontendStack`とは別スタックに分離している。
- **GithubOidcStack**: GitHub Actions が長期アクセスキーなしでAWSにデプロイできるようにする OIDC 用 IAM ロール。CDKブートストラップロール一式のみを AssumeRole できる最小権限構成。
- **E2eScreenshotsStack**: PRのE2E CIが撮ったスクリーンショットの保存先（非公開S3、14日で自動削除）、PRごとにOIDCで引き受けるアップロード専用ロール、閲覧用のCloudFront（OAC経由でのみS3を読む）。PRコメントにはCloudFrontのURLが貼られる。

## 初回セットアップ（手動・一度だけ）

CI自身にはまだAWSへの権限がないため、以下は管理者権限を持つローカル環境（`aws configure` 等で認証済み）から実行する。

```bash
cd infra
npm install

# 1. このAWSアカウント/リージョンでCDKを未ブートストラップの場合のみ
npx cdk bootstrap aws://<ACCOUNT_ID>/<REGION>

# 2. GitHub ActionsからAssumeされるOIDCロールを作成
npx cdk deploy GithubOidcStack
```

デプロイ後に出力される `DeployRoleArn` を、対象リポジトリの GitHub Secrets に登録する。

- `AWS_DEPLOY_ROLE_ARN`: 上記で出力されたロールARN
- (任意) リポジトリ変数 `AWS_REGION`: デプロイ先リージョン（未設定時は `ap-northeast-1`）

以降、`main` ブランチへのpush（または手動実行）で `.github/workflows/deploy.yml` が `FrontendStack` をデプロイする。

## E2Eスクリーンショット配信のセットアップ（手動）

PRコメントのスクリーンショットは `E2eScreenshotsStack` のCloudFront経由で配信する。このスタックはCIからはデプロイされないため、管理者権限を持つローカル環境から反映する。

```bash
cd infra
npm install
npx cdk diff E2eScreenshotsStack     # 追加されるのはCloudFrontディストリビューションとOAC、バケットポリシー
npx cdk deploy E2eScreenshotsStack
```

デプロイ後に出力される値を、対象リポジトリの GitHub に登録する（Settings → Secrets and variables → Actions）。

- Secrets `AWS_E2E_SCREENSHOT_ROLE_ARN`: 出力 `RoleArn`
- Variables `E2E_SCREENSHOT_BUCKET_NAME`: 出力 `BucketName`
- Variables `E2E_SCREENSHOT_CDN_DOMAIN`: 出力 `DistributionDomainName`（例: `d111111abcdef8.cloudfront.net`）

`E2E_SCREENSHOT_CDN_DOMAIN` が未設定の間は、従来どおりS3の署名付きURLにフォールバックする。署名にOIDCロールの一時認証情報（最長1時間）を使うため、このURLは約1時間で見られなくなる。

- URLを知っていれば誰でも画像を見られる（キーにリポジトリ名・PR番号・コミットSHAを含む）。非公開にしたい画像は置かないこと。
- 費用: CloudFrontに月額の固定費はなく、無料枠（月1TBの転送と1,000万リクエスト）に収まる想定。S3の保存費は従来どおり（14日で削除）。

## デフォルトの前提

- GitHub リポジトリ: `niranken/threejs-profile-test`
- OIDCロールをAssumeできるのは `main` ブランチからのワークフロー実行のみ（`bin/infra.ts` の `githubRepo` / `allowedBranch` で変更可能）
- CloudFrontはデフォルトでカスタムドメイン未設定（`*.cloudfront.net` で配信）。独自ドメインを使う場合は下記「カスタムドメインを使う場合」を参照。
- `SiteBucket` は `RemovalPolicy.DESTROY` + `autoDeleteObjects: true`。検証用途のための設定であり、本番でバケットを誤削除から守りたい場合は `RETAIN` に変更する。

## カスタムドメインを使う場合

対象ドメイン（例: `portfolio.example.com`）を管理するRoute53ホストゾーンが同一AWSアカウントに存在することが前提。

```bash
cd infra
npx cdk deploy CertificateStack FrontendStack \
  -c siteDomain=portfolio.example.com
  # ゾーン名が siteDomain の親ドメインと異なる場合のみ:
  # -c hostedZoneDomain=example.com
```

- `hostedZoneDomain` を省略すると、`siteDomain` の先頭ラベルを除いた部分（`portfolio.example.com` → `example.com`）がゾーン名とみなされる。
- **対象の名前に既存のCNAMEレコードがある場合は事前に削除しておくこと。** Route53は同じ名前にCNAMEとA/AAAA(Alias)レコードを共存させられないため、CNAMEが残ったままだとRoute53 Aliasレコードの作成時にデプロイが失敗する。
- GitHub Actions (`deploy.yml`) から自動デプロイする場合も、`cdk deploy`のコマンドに同じ`-c siteDomain=...`を渡すよう `working-directory: infra` のステップを更新すること（現状のワークフローは `FrontendStack` のみをドメイン指定なしでデプロイする設定になっている）。

## ローカルでの確認

```bash
cd infra
npm install
npx cdk diff FrontendStack   # 差分確認
npx cdk synth                # CloudFormationテンプレート出力
```
