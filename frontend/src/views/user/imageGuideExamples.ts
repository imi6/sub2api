export type ImageGuideExampleKey =
  | 'models' | 'generate' | 'syncResponse' | 'editsJson' | 'editsMultipart'
  | 'asyncSubmit' | 'asyncResponse' | 'poll' | 'completed' | 'failed' | 'download' | 'python'

/** 仅构造展示示例，不会自动创建图片任务。 */
export function buildImageGuideExamples(baseUrl: string): Record<ImageGuideExampleKey, string> {
  const apiUrl = `${baseUrl}/v1`
  const shellQuote = (value: string) => `'${value.replace(/'/g, `'"'"'`)}'`
  const auth = `  -H 'Authorization: Bearer YOUR_API_KEY'`
  const request = (path: string, body: Record<string, unknown>) => [
    `curl --fail-with-body --silent --show-error ${shellQuote(`${apiUrl}${path}`)} \\`,
    `${auth} \\`,
    `  -H 'Content-Type: application/json' \\`,
    `  --data ${shellQuote(JSON.stringify(body, null, 2))}`,
  ].join('\n')
  const payload = {
    model: 'YOUR_IMAGE_MODEL',
    prompt: '一座位于海边的白色灯塔，日落时的暖色光线，写实摄影风格。',
    n: 1,
    size: '1024x1024',
  }
  const task = { id: 'imgtask_EXAMPLE', task_id: 'imgtask_EXAMPLE', object: 'image.generation.task' }

  return {
    models: [`curl --fail-with-body --silent --show-error ${shellQuote(`${apiUrl}/models`)} \\`, auth].join('\n'),
    generate: request('/images/generations', payload),
    syncResponse: JSON.stringify({ created: 1784092800, data: [{ b64_json: 'BASE64_IMAGE_BYTES' }] }, null, 2),
    editsJson: request('/images/edits', {
      model: 'YOUR_IMAGE_MODEL',
      prompt: '保留图片中商品的外观与文字，将背景改为浅色摄影棚。',
      images: [{ image_url: 'https://example.com/reference.png' }],
      n: 1,
      size: '1024x1024',
    }),
    editsMultipart: [
      `curl --fail-with-body --silent --show-error ${shellQuote(`${apiUrl}/images/edits`)} \\`,
      `${auth} \\`,
      `  -F 'model=YOUR_IMAGE_MODEL' \\`,
      `  -F 'prompt=保留商品外观，将背景改为浅色摄影棚。' \\`,
      `  -F 'image=@./reference.png;type=image/png' \\`,
      `  -F 'n=1' \\`,
      `  -F 'size=1024x1024'`,
    ].join('\n'),
    asyncSubmit: request('/images/generations/async', payload),
    asyncResponse: JSON.stringify({
      ...task, status: 'processing', created_at: 1784092800, expires_at: 1784179200,
      poll_url: '/v1/images/tasks/imgtask_EXAMPLE',
    }, null, 2),
    poll: [`curl --fail-with-body --silent --show-error ${shellQuote(`${apiUrl}/images/tasks/imgtask_EXAMPLE`)} \\`, auth].join('\n'),
    completed: JSON.stringify({
      ...task, status: 'completed', http_status: 200,
      image_url: 'https://example.com/generated-image.png',
      result: { created: 1784092923, data: [{ url: 'https://example.com/generated-image.png' }] },
      created_at: 1784092800, completed_at: 1784092923, expires_at: 1784179323,
    }, null, 2),
    failed: JSON.stringify({
      ...task, status: 'failed', http_status: 502,
      error: { type: 'api_error', message: 'Upstream request failed' },
      created_at: 1784092800, completed_at: 1784092923, expires_at: 1784179323,
    }, null, 2),
    download: [
      '# 将 URL 替换为实际返回地址，保留完整签名参数，不附加本站 API 密钥。',
      `curl --fail --location --silent --show-error \\`,
      `  'https://example.com/generated-image.png' \\`,
      `  --output image.png`,
    ].join('\n'),
    python: `# 安装依赖：pip install requests
# 创建：设置 API_KEY、IMAGE_MODEL；恢复：设置 API_KEY、IMAGE_TASK_ID。
# 可选 API_BASE_URL；尺寸与其他参数须按模型调整。
import os
import time
from pathlib import Path
from urllib.parse import quote, urlparse

import requests

BASE = os.environ.get("API_BASE_URL", ${JSON.stringify(baseUrl)}).rstrip("/")
if BASE.lower().endswith("/v1"):
    BASE = BASE[:-3]
HEADERS = {"Authorization": "Bearer " + os.environ["API_KEY"]}
task_id = os.environ.get("IMAGE_TASK_ID", "").strip()

if not task_id:
    # 只提交一次；超时或断线后先核对记录，不自动重新创建。
    try:
        with requests.post(BASE + "/v1/images/generations/async", headers=HEADERS,
                           json={"model": os.environ["IMAGE_MODEL"],
                                 "prompt": "一座海边灯塔，日落暖光，写实摄影。",
                                 "n": 1, "size": "1024x1024"},
                           timeout=(10, 60), allow_redirects=False) as response:
            if response.status_code != 202:
                raise RuntimeError(f"提交返回 HTTP {response.status_code}：{response.text[:500]}；请核对记录后再决定是否重试。")
            created = response.json()
    except (requests.RequestException, ValueError) as error:
        raise RuntimeError("提交结果不确定，请核对使用记录或联系支持，切勿自动重新提交。") from error
    task_id = created.get("task_id") or created.get("id")
    if not isinstance(task_id, str) or not task_id.strip():
        raise RuntimeError("已受理响应缺少任务 ID，请保存响应并联系支持，不重新提交。")

print("请保存任务 ID，设置 IMAGE_TASK_ID 可恢复：", task_id, flush=True)
task_url = BASE + "/v1/images/tasks/" + quote(task_id, safe="")
deadline = time.monotonic() + 35 * 60
delay = 3

while time.monotonic() < deadline:
    time.sleep(min(delay, max(0, deadline - time.monotonic())))
    try:
        response = requests.get(task_url, headers=HEADERS,
                                timeout=(10, 60), allow_redirects=False)
    except requests.RequestException:
        delay = min(max(3, delay * 2), 60)
        continue  # 只重试原任务的查询
    with response:
        if 500 <= response.status_code < 600:
            delay = min(max(3, delay * 2), 60)
            continue
        if response.status_code != 200:
            # 429 也可能是余额、额度限制，先检查正文再决定如何处理。
            raise RuntimeError(f"查询 HTTP {response.status_code}：{response.text[:500]}；保留任务 ID 后处理原因。")
        state = response.json()
        try:
            delay = max(3, float(response.headers.get("Retry-After", "3")))
        except ValueError:
            delay = 3
    if state.get("status") == "processing":
        continue
    if state.get("status") == "failed":
        raise RuntimeError(f"任务失败：HTTP {state.get('http_status')}，{state.get('error')}；核对使用记录后再决定是否重试。")
    if state.get("status") != "completed":
        raise RuntimeError("未知任务状态，请保存任务 ID 和响应并联系支持。")

    data = state.get("result", {}).get("data", [])
    urls = [item.get("url") for item in data if isinstance(item, dict) and item.get("url")]
    if not urls and state.get("image_url"):
        urls = [state["image_url"]]
    if not urls:
        raise RuntimeError("任务已完成但未找到图片 URL，请保留任务 ID 联系支持。")
    output_dir = Path("image_results") / task_id
    output_dir.mkdir(parents=True, exist_ok=True)
    extensions = {"image/png": ".png", "image/jpeg": ".jpg", "image/webp": ".webp",
                  "image/gif": ".gif", "image/avif": ".avif", "image/svg+xml": ".svg"}
    for index, url in enumerate(urls, 1):
        if not isinstance(url, str) or urlparse(url).scheme not in {"http", "https"}:
            raise RuntimeError("结果 URL 格式异常，请核对响应。")
        # 外部图片下载不携带本站 HEADERS，保留签名 URL 原样。
        with requests.get(url, stream=True, timeout=(10, 120)) as image:
            image.raise_for_status()
            media_type = image.headers.get("Content-Type", "").split(";", 1)[0].lower()
            extension = extensions.get(media_type)
            if not extension:
                raise RuntimeError("下载未返回支持的图片类型，请检查响应后再保存。")
            output = output_dir / (str(index) + extension)
            if output.exists():
                print("文件已存在，请核对：", output)
                continue
            temporary = output.with_suffix(output.suffix + ".part")
            owns_temporary = False
            try:
                with temporary.open("xb") as file:
                    owns_temporary = True
                    for chunk in image.iter_content(1024 * 1024):
                        if chunk:
                            file.write(chunk)
                if temporary.stat().st_size == 0:
                    raise RuntimeError("下载文件为空。")
                temporary.replace(output)
            except Exception:
                if owns_temporary and temporary.exists():
                    temporary.unlink()
                raise
            print("已保存：", output.resolve())
    break
else:
    raise TimeoutError("本地等待已达上限，保留 IMAGE_TASK_ID 并用原密钥恢复；任务没有因本地退出而取消。")`,
  }
}
