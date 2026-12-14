import * as cdk from "aws-cdk-lib";
import * as cloudfront from "aws-cdk-lib/aws-cloudfront";
import * as origins from "aws-cdk-lib/aws-cloudfront-origins";
import * as iam from "aws-cdk-lib/aws-iam";
import * as s3 from "aws-cdk-lib/aws-s3";
import type { Construct } from "constructs";

export interface E2eScreenshotsStackProps extends cdk.StackProps {
  /** "owner/repo" 形式のGitHubリポジトリ */
  readonly githubRepo: string;
}

/**
 * PR起動時のE2E CIが撮影したスクリーンショットを保存する非公開バケットと、
 * そこへPutObjectするためだけのOIDCデプロイ専用ロール、および閲覧用のCloudFront配信。
 * GithubOidcStack のデプロイ用ロール（main/production限定）とは異なり、
 * このロールは pull_request イベントごとに引き受けられる必要があるため分離している。
 */
export class E2eScreenshotsStack extends cdk.Stack {
  public readonly bucket: s3.Bucket;
  public readonly uploadRole: iam.Role;
  public readonly distribution: cloudfront.Distribution;

  constructor(scope: Construct, id: string, props: E2eScreenshotsStackProps) {
    super(scope, id, props);

    this.bucket = new s3.Bucket(this, "E2eScreenshotsBucket", {
      bucketName: `github-actions-threejs-profile-e2e-screenshots-${this.account}`,
      encryption: s3.BucketEncryption.S3_MANAGED,
      blockPublicAccess: s3.BlockPublicAccess.BLOCK_ALL,
      enforceSSL: true,
      versioned: false,
      // CI実行ごとの使い捨て成果物のため、ライフサイクルルールで14日後に自動削除する。
      // CloudFront経由のURLには期限がないため、画像が見られる期間はこの14日で決まる。
      lifecycleRules: [
        {
          prefix: "e2e/",
          expiration: cdk.Duration.days(14),
        },
      ],
      removalPolicy: cdk.RemovalPolicy.DESTROY,
      autoDeleteObjects: true,
    });

    // PRコメントに貼る画像URLを配信するCloudFront。
    // 以前はS3の署名付きURLを使っていたが、OIDCロールの一時認証情報（最長1時間）で
    // 署名されるため、有効期限を7日にしても約1時間で ExpiredToken になっていた。
    // バケットは非公開（BLOCK_ALL）のまま、Origin Access Control (OAC) 経由でのみ読ませる。
    this.distribution = new cloudfront.Distribution(this, "E2eScreenshotsDistribution", {
      comment: "threejs-profile-test e2e screenshots",
      // 閲覧者は主に日本からのため、日本のエッジを含む PRICE_CLASS_200 を使う。
      priceClass: cloudfront.PriceClass.PRICE_CLASS_200,
      defaultBehavior: {
        origin: origins.S3BucketOrigin.withOriginAccessControl(this.bucket),
        viewerProtocolPolicy: cloudfront.ViewerProtocolPolicy.REDIRECT_TO_HTTPS,
        allowedMethods: cloudfront.AllowedMethods.ALLOW_GET_HEAD,
        // キーにコミットSHAを含み同じURLの中身は変わらないため、標準のキャッシュで問題ない。
        cachePolicy: cloudfront.CachePolicy.CACHING_OPTIMIZED,
      },
    });

    // GitHub OIDCプロバイダはAWSアカウントにつき同一URLで1つしか作成できない
    // （IAMの制約）。GithubOidcStack で作成済みのものを新規作成せず参照する。
    const provider = iam.OpenIdConnectProvider.fromOpenIdConnectProviderArn(
      this,
      "GithubOidcProvider",
      `arn:${this.partition}:iam::${this.account}:oidc-provider/token.actions.githubusercontent.com`,
    );

    this.uploadRole = new iam.Role(this, "GithubActionsE2eScreenshotsRole", {
      roleName: "github-actions-threejs-profile-e2e-screenshots",
      description: `E2E screenshot upload role assumed via OIDC by GitHub Actions on pull_request (${props.githubRepo})`,
      maxSessionDuration: cdk.Duration.hours(1),
      assumedBy: new iam.WebIdentityPrincipal(provider.openIdConnectProviderArn, {
        StringEquals: {
          "token.actions.githubusercontent.com:aud": "sts.amazonaws.com",
          // mainブランチ限定のデプロイ用ロールとは異なり、PRごとに引き受けられる
          // 必要があるため pull_request イベントのsubクレームを許可する。
          "token.actions.githubusercontent.com:sub": `repo:${props.githubRepo}:pull_request`,
        },
      }),
    });

    // アップロード（PutObject）に加え、CDNドメイン未設定時のフォールバック（署名付きURL）
    // 用にGetObjectのみ許可する。ListBucket・Delete系は付与しない。
    this.uploadRole.addToPolicy(
      new iam.PolicyStatement({
        sid: "UploadAndSignE2eScreenshots",
        effect: iam.Effect.ALLOW,
        actions: ["s3:PutObject", "s3:GetObject"],
        resources: [this.bucket.arnForObjects("e2e/*")],
      }),
    );

    new cdk.CfnOutput(this, "BucketName", {
      value: this.bucket.bucketName,
      description: "GitHub Actionsのvars(E2E_SCREENSHOT_BUCKET_NAME)に設定するバケット名",
    });
    new cdk.CfnOutput(this, "RoleArn", {
      value: this.uploadRole.roleArn,
      description: "GitHub Actionsのsecrets(AWS_E2E_SCREENSHOT_ROLE_ARN)に設定するARN",
    });
    new cdk.CfnOutput(this, "DistributionDomainName", {
      value: this.distribution.distributionDomainName,
      description: "GitHub Actionsのvars(E2E_SCREENSHOT_CDN_DOMAIN)に設定するCloudFrontドメイン",
    });
  }
}
